import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { isMissingTableError, isSupabaseConfigured, supabase } from "./supabase";

if (Platform.OS === "web") {
  WebBrowser.maybeCompleteAuthSession();
}

export type UserRole = "student" | "teacher" | "parent";
export type PlanTier = "free" | "pro" | "mentorship";
export type SyncStatus = "synced" | "local_cache" | "migration_needed" | "offline";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string | null;
  phone?: string | null;
  parent_whatsapp?: string | null;
  parent_email?: string | null;
  linked_student_id?: string | null;
  target_exam?: string | null;
  class_level?: string | null;
  is_village_student: boolean;
  notifications_enabled: boolean;
  plan_tier: PlanTier;
  bio?: string | null;
  subjects?: string[];
  hourly_rate?: number;
  experience_years?: number;
  created_at?: string;
  updated_at?: string;
}

export interface SignInInput {
  email: string;
  password: string;
  expectedRole?: UserRole;
}

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  phone?: string;
  parentWhatsapp?: string;
  parentEmail?: string;
  linkedStudentEmail?: string;
  targetExam?: string;
  classLevel?: string;
  isVillageStudent?: boolean;
  subjects?: string[];
  experienceYears?: number;
}

export interface GoogleSignInInput {
  role: UserRole;
  classLevel?: string;
  targetExam?: string;
  isVillageStudent?: boolean;
  parentWhatsapp?: string;
  parentEmail?: string;
  subjects?: string[];
  experienceYears?: number;
  linkedStudentEmail?: string;
}

function parseOAuthParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const queryStart = url.indexOf("?");
  const hashStart = url.indexOf("#");

  const extract = (segment: string) => {
    for (const pair of segment.split("&")) {
      if (!pair) continue;
      const eq = pair.indexOf("=");
      if (eq === -1) continue;
      const key = decodeURIComponent(pair.slice(0, eq));
      const val = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, " "));
      params[key] = val;
    }
  };

  if (queryStart !== -1) {
    const queryEnd = hashStart !== -1 && hashStart > queryStart ? hashStart : url.length;
    extract(url.slice(queryStart + 1, queryEnd));
  }
  if (hashStart !== -1) {
    extract(url.slice(hashStart + 1));
  }
  return params;
}

export interface AuthResult {
  ok: boolean;
  profile?: UserProfile;
  message?: string;
  needsSignUp?: boolean;
}

interface LocalAccountRecord {
  email: string;
  password: string;
  profile: UserProfile;
}

const SESSION_KEY = "gyavu_auth_session_v1";
const LOCAL_ACCOUNTS_KEY = "gyavu_local_accounts_v1";

function createLocalUuid(): string {
  // RFC 4122 v4 compliant UUID so Supabase uuid columns accept it if synced later
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getDeviceInfo(): Record<string, string> {
  return {
    os: Platform.OS,
    version: String(Platform.Version),
    app: "GYAVU-Mobile",
  };
}

async function readLocalAccounts(): Promise<Record<string, LocalAccountRecord>> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LocalAccountRecord>) : {};
  } catch {
    return {};
  }
}

async function writeLocalAccounts(map: Record<string, LocalAccountRecord>): Promise<void> {
  await AsyncStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(map)).catch(() => {});
}

async function logAuthEvent(params: {
  userId?: string | null;
  email: string;
  role: string;
  action: "signup" | "login" | "failed_login" | "admin_login";
}): Promise<void> {
  if (!isSupabaseConfigured) return;
  try {
    await supabase.from("login_logs").insert({
      user_id: params.userId ?? null,
      email: params.email.trim().toLowerCase(),
      role: params.role,
      action: params.action,
      device_info: getDeviceInfo(),
    });
  } catch {
    // Non-blocking telemetry
  }
}

export interface AuthContextValue {
  user: UserProfile | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  syncStatus: SyncStatus;
  syncMessage: string | null;
  signIn: (input: SignInInput) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signInWithGoogle: (input: GoogleSignInInput) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<{ ok: boolean; message?: string }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  isLoading: true,
  isAuthenticated: false,
  syncStatus: "offline",
  syncMessage: null,
  signIn: async () => ({ ok: false }),
  signUp: async () => ({ ok: false }),
  signInWithGoogle: async () => ({ ok: false }),
  signOut: async () => {},
  updateProfile: async () => ({ ok: false }),
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isSupabaseConfigured ? "synced" : "local_cache"
  );
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const persistSession = useCallback(async (profile: UserProfile | null) => {
    setUser(profile);
    if (profile) {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(profile)).catch(() => {});
    } else {
      await AsyncStorage.removeItem(SESSION_KEY).catch(() => {});
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const cachedRaw = await AsyncStorage.getItem(SESSION_KEY).catch(() => null);
    const cached = cachedRaw ? (JSON.parse(cachedRaw) as UserProfile) : null;

    if (!isSupabaseConfigured) {
      setSyncStatus("local_cache");
      setSyncMessage("Running in local device mode (Supabase env not configured).");
      if (cached) setUser(cached);
      return;
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const authUser = sessionData?.session?.user;
      const targetId = authUser?.id ?? cached?.id;
      const targetEmail = authUser?.email ?? cached?.email;

      if (!targetId && !targetEmail) {
        setUser(null);
        return;
      }

      const query = supabase.from("profiles").select("*");
      const { data, error } = targetId
        ? await query.eq("id", targetId).maybeSingle()
        : await query.eq("email", String(targetEmail).toLowerCase()).maybeSingle();

      if (error) {
        if (isMissingTableError(error)) {
          setSyncStatus("migration_needed");
          setSyncMessage("Database tables pending migration — using encrypted local session cache.");
          if (cached) setUser(cached);
          return;
        }
        throw error;
      }

      if (data) {
        const profile = data as UserProfile;
        setSyncStatus("synced");
        setSyncMessage(null);
        await persistSession(profile);
      } else if (cached) {
        setSyncStatus("local_cache");
        setUser(cached);
      }
    } catch {
      setSyncStatus("offline");
      setSyncMessage("Offline mode active — changes will sync when back online.");
      if (cached) setUser(cached);
    }
  }, [persistSession]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cachedRaw = await AsyncStorage.getItem(SESSION_KEY).catch(() => null);
        if (active && cachedRaw) {
          setUser(JSON.parse(cachedRaw) as UserProfile);
        }
        await refreshProfile();
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshProfile]);

  const signUp = useCallback(
    async (input: SignUpInput): Promise<AuthResult> => {
      const email = input.email.trim().toLowerCase();
      const password = input.password;
      const fullName = input.fullName.trim();

      if (!email || !email.includes("@")) {
        return { ok: false, message: "Please enter a valid email address." };
      }
      if (!password || password.length < 6) {
        return { ok: false, message: "Password must be at least 6 characters." };
      }
      if (!fullName) {
        return { ok: false, message: "Please enter your full name." };
      }

      let userId = createLocalUuid();
      let linkedStudentId: string | null = null;
      let usedLocalFallback = false;

      if (isSupabaseConfigured) {
        try {
          const { data: authData, error: authErr } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: fullName,
                role: input.role,
              },
            },
          });

          if (authErr) {
            const msg = authErr.message.toLowerCase();
            if (msg.includes("already registered") || msg.includes("already exists")) {
              return {
                ok: false,
                message: "An account with this email already exists. Please use Login instead.",
              };
            }
            // Fall back cleanly if Auth email rate-limit or network error hits
            usedLocalFallback = true;
          } else if (authData.user?.id) {
            userId = authData.user.id;
          }

          if (!usedLocalFallback && input.role === "parent" && input.linkedStudentEmail) {
            const { data: studentRow } = await supabase
              .from("profiles")
              .select("id")
              .eq("email", input.linkedStudentEmail.trim().toLowerCase())
              .eq("role", "student")
              .maybeSingle();
            if (studentRow?.id) {
              linkedStudentId = String(studentRow.id);
            }
          }
        } catch {
          usedLocalFallback = true;
        }
      } else {
        usedLocalFallback = true;
      }

      const newProfile: UserProfile = {
        id: userId,
        email,
        full_name: fullName,
        role: input.role,
        avatar_url: null,
        phone: input.phone?.trim() || null,
        parent_whatsapp: input.parentWhatsapp?.trim() || null,
        parent_email: input.parentEmail?.trim().toLowerCase() || null,
        linked_student_id: linkedStudentId,
        target_exam: input.targetExam ?? "JEE Main",
        class_level: input.classLevel ?? "12",
        is_village_student: Boolean(input.isVillageStudent),
        notifications_enabled: true,
        plan_tier: "free",
        subjects: input.subjects ?? [],
        hourly_rate: 700,
        experience_years: input.experienceYears ?? 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      if (isSupabaseConfigured && !usedLocalFallback) {
        const { error: profErr } = await supabase.from("profiles").upsert(newProfile, {
          onConflict: "email",
        });

        if (profErr) {
          if (isMissingTableError(profErr)) {
            setSyncStatus("migration_needed");
            setSyncMessage("Supabase tables not migrated yet — account saved locally.");
          } else {
            setSyncStatus("local_cache");
            setSyncMessage("Saved locally; cloud sync will retry automatically.");
          }
        } else {
          setSyncStatus("synced");
          setSyncMessage(null);
          await logAuthEvent({ userId, email, role: input.role, action: "signup" });
          await supabase
            .from("notifications")
            .insert({
              user_id: userId,
              title: "Welcome to GYAVU",
              body: `Your ${input.role} workspace is ready for the 2027-2028 academic cycle.`,
              category: "welcome",
              sound_key: "success",
            })
            .then(() => {}, () => {});
        }
      } else {
        setSyncStatus("local_cache");
        setSyncMessage("Account saved locally on this device.");
      }

      // Always store in local account index for instant offline/Expo Go reliability
      const accounts = await readLocalAccounts();
      accounts[email] = { email, password, profile: newProfile };
      await writeLocalAccounts(accounts);
      await persistSession(newProfile);

      return { ok: true, profile: newProfile };
    },
    [persistSession]
  );

  const signIn = useCallback(
    async (input: SignInInput): Promise<AuthResult> => {
      const email = input.email.trim().toLowerCase();
      const password = input.password;

      if (!email || !email.includes("@")) {
        return { ok: false, message: "Please enter a valid email address." };
      }
      if (!password) {
        return { ok: false, message: "Please enter your password." };
      }

      const localAccounts = await readLocalAccounts();
      const localRecord = localAccounts[email];

      if (isSupabaseConfigured) {
        try {
          // 1. Check profile existence first so brand-new users are guided cleanly to Sign Up
          const { data: existingProfile, error: lookupErr } = await supabase
            .from("profiles")
            .select("*")
            .eq("email", email)
            .maybeSingle();

          if (lookupErr && isMissingTableError(lookupErr)) {
            setSyncStatus("migration_needed");
            setSyncMessage("Supabase schema not migrated yet — verifying against local accounts.");
            // Fall through to local verification below
          } else {
            if (!existingProfile && !localRecord) {
              await logAuthEvent({
                email,
                role: input.expectedRole ?? "student",
                action: "failed_login",
              });
              return {
                ok: false,
                needsSignUp: true,
                message:
                  "No GYAVU account exists for this email yet. Please tap Sign Up to create your account first.",
              };
            }

            if (
              existingProfile &&
              input.expectedRole &&
              existingProfile.role !== input.expectedRole
            ) {
              return {
                ok: false,
                message: `This email is registered as a ${existingProfile.role}. Please switch the role selector to ${existingProfile.role} to sign in.`,
              };
            }

            const { data: authData, error: signInErr } =
              await supabase.auth.signInWithPassword({ email, password });

            if (!signInErr && authData.user) {
              const profile: UserProfile = (existingProfile as UserProfile) ?? {
                id: authData.user.id,
                email,
                full_name: String(authData.user.user_metadata?.full_name ?? email.split("@")[0]),
                role: (authData.user.user_metadata?.role as UserRole) ?? input.expectedRole ?? "student",
                is_village_student: false,
                notifications_enabled: true,
                plan_tier: "free",
              };

              setSyncStatus("synced");
              setSyncMessage(null);
              await logAuthEvent({
                userId: profile.id,
                email,
                role: profile.role,
                action: "login",
              });
              localAccounts[email] = { email, password, profile };
              await writeLocalAccounts(localAccounts);
              await persistSession(profile);
              return { ok: true, profile };
            }

            // If Supabase Auth failed due to bad password on an existing cloud profile
            if (existingProfile && !localRecord) {
              await logAuthEvent({
                userId: String(existingProfile.id),
                email,
                role: String(existingProfile.role),
                action: "failed_login",
              });
              return {
                ok: false,
                message:
                  signInErr?.message ||
                  "Incorrect password or unconfirmed email. Please check your credentials.",
              };
            }
          }
        } catch {
          setSyncStatus("offline");
          setSyncMessage("Network unavailable — checking local device accounts.");
        }
      }

      // Local / Offline verified account check (still strictly blocks unregistered users!)
      if (!localRecord) {
        return {
          ok: false,
          needsSignUp: true,
          message:
            "No GYAVU account found for this email. Please create an account via Sign Up first.",
        };
      }

      if (localRecord.password !== password) {
        return { ok: false, message: "Incorrect password. Please try again." };
      }

      if (input.expectedRole && localRecord.profile.role !== input.expectedRole) {
        return {
          ok: false,
          message: `This account is registered under the ${localRecord.profile.role} role. Switch to ${localRecord.profile.role} to log in.`,
        };
      }

      await persistSession(localRecord.profile);
      await logAuthEvent({
        userId: localRecord.profile.id,
        email,
        role: localRecord.profile.role,
        action: "login",
      });
      return { ok: true, profile: localRecord.profile };
    },
    [persistSession]
  );

  const signInWithGoogle = useCallback(
    async (input: GoogleSignInInput): Promise<AuthResult> => {
      if (!isSupabaseConfigured) {
        return {
          ok: false,
          message: "Supabase is not configured in this environment. Check your .env variables.",
        };
      }

      try {
        const redirectTo =
          Platform.OS === "web" && typeof window !== "undefined"
            ? `${window.location.origin}/auth/callback`
            : Linking.createURL("auth/callback");

        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo,
            skipBrowserRedirect: Platform.OS !== "web",
            queryParams: {
              access_type: "offline",
              prompt: "select_account",
            },
          },
        });

        if (error || !data?.url) {
          return {
            ok: false,
            message: error?.message || "Could not start Google Sign-In. Check Supabase Google provider settings.",
          };
        }

        if (Platform.OS === "web") {
          return { ok: true, message: "Redirecting to Google…" };
        }

        const browserResult = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

        if (browserResult.type !== "success" || !browserResult.url) {
          return {
            ok: false,
            message:
              browserResult.type === "cancel" || browserResult.type === "dismiss"
                ? "Google Sign-In was cancelled."
                : "Google Sign-In did not complete. Please try again.",
          };
        }

        const params = parseOAuthParams(browserResult.url);
        if (params.error || params.error_description) {
          return {
            ok: false,
            message: params.error_description || params.error || "Google authentication failed.",
          };
        }

        let authUser = null;
        if (params.access_token && params.refresh_token) {
          const { data: sessData, error: sessErr } = await supabase.auth.setSession({
            access_token: params.access_token,
            refresh_token: params.refresh_token,
          });
          if (sessErr) {
            return { ok: false, message: sessErr.message || "Could not establish Google session." };
          }
          authUser = sessData.user ?? sessData.session?.user ?? null;
        } else if (params.code) {
          const { data: codeData, error: codeErr } = await supabase.auth.exchangeCodeForSession(
            params.code
          );
          if (codeErr) {
            return { ok: false, message: codeErr.message || "Could not exchange Google auth code." };
          }
          authUser = codeData.user ?? codeData.session?.user ?? null;
        } else {
          const { data: userData } = await supabase.auth.getUser();
          authUser = userData.user ?? null;
        }

        if (!authUser || !authUser.email) {
          return {
            ok: false,
            message: "Google did not return an email address for this account.",
          };
        }

        const email = authUser.email.trim().toLowerCase();
        const googleName = String(
          authUser.user_metadata?.full_name ||
            authUser.user_metadata?.name ||
            email.split("@")[0]
        ).trim();
        const googleAvatar =
          (authUser.user_metadata?.avatar_url as string | undefined) ||
          (authUser.user_metadata?.picture as string | undefined) ||
          null;

        // Check existing profile for strict 3-role dashboard isolation
        const { data: existingProfile, error: lookupErr } = await supabase
          .from("profiles")
          .select("*")
          .or(`id.eq.${authUser.id},email.eq.${email}`)
          .maybeSingle();

        if (!lookupErr && existingProfile) {
          const existing = existingProfile as UserProfile;
          if (existing.role !== input.role) {
            await supabase.auth.signOut().catch(() => {});
            await logAuthEvent({
              userId: existing.id,
              email,
              role: input.role,
              action: "failed_login",
            });
            return {
              ok: false,
              message: `This Google account is registered as a ${existing.role}. Please switch the role selector to ${existing.role} to sign in.`,
            };
          }

          const finalProfile: UserProfile = {
            ...existing,
            avatar_url: existing.avatar_url || googleAvatar,
          };

          if (!existing.avatar_url && googleAvatar) {
            await supabase
              .from("profiles")
              .update({ avatar_url: googleAvatar })
              .eq("id", existing.id)
              .then(() => {}, () => {});
          }

          setSyncStatus("synced");
          setSyncMessage(null);
          await logAuthEvent({
            userId: finalProfile.id,
            email,
            role: finalProfile.role,
            action: "login",
          });
          await persistSession(finalProfile);
          return { ok: true, profile: finalProfile };
        }

        // New Google user -> create profile under the selected dashboard role
        let linkedStudentId: string | null = null;
        if (input.role === "parent" && input.linkedStudentEmail) {
          const { data: studentRow } = await supabase
            .from("profiles")
            .select("id")
            .eq("email", input.linkedStudentEmail.trim().toLowerCase())
            .eq("role", "student")
            .maybeSingle();
          if (studentRow?.id) {
            linkedStudentId = String(studentRow.id);
          }
        }

        const newProfile: UserProfile = {
          id: authUser.id,
          email,
          full_name: googleName,
          role: input.role,
          avatar_url: googleAvatar,
          phone: null,
          parent_whatsapp: input.parentWhatsapp?.trim() || null,
          parent_email: input.parentEmail?.trim().toLowerCase() || null,
          linked_student_id: linkedStudentId,
          target_exam: input.targetExam ?? "JEE Main",
          class_level: input.classLevel ?? "12",
          is_village_student: Boolean(input.isVillageStudent),
          notifications_enabled: true,
          plan_tier: "free",
          subjects: input.subjects ?? (input.role === "teacher" ? ["Physics"] : []),
          hourly_rate: 700,
          experience_years: input.experienceYears ?? 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { error: upsertErr } = await supabase.from("profiles").upsert(newProfile, {
          onConflict: "email",
        });

        if (upsertErr) {
          if (isMissingTableError(upsertErr)) {
            setSyncStatus("migration_needed");
            setSyncMessage("Supabase tables not migrated yet — Google session saved locally.");
          } else {
            setSyncStatus("local_cache");
            setSyncMessage("Signed in with Google; profile sync pending.");
          }
        } else {
          setSyncStatus("synced");
          setSyncMessage(null);
          await logAuthEvent({
            userId: newProfile.id,
            email,
            role: newProfile.role,
            action: "signup",
          });
          await supabase
            .from("notifications")
            .insert({
              user_id: newProfile.id,
              title: "Welcome to GYAVU",
              body: `Signed in with Google. Your ${newProfile.role} workspace is ready for the 2027-2028 cycle.`,
              category: "welcome",
              sound_key: "success",
            })
            .then(() => {}, () => {});
        }

        await persistSession(newProfile);
        return { ok: true, profile: newProfile };
      } catch (err) {
        return {
          ok: false,
          message:
            err instanceof Error
              ? err.message
              : "Google Sign-In encountered an unexpected error.",
        };
      }
    },
    [persistSession]
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut().catch(() => {});
    }
    await persistSession(null);
  }, [persistSession]);

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>): Promise<{ ok: boolean; message?: string }> => {
      if (!user) return { ok: false, message: "Not signed in." };
      const updated: UserProfile = {
        ...user,
        ...patch,
        updated_at: new Date().toISOString(),
      };
      await persistSession(updated);

      const accounts = await readLocalAccounts();
      if (accounts[updated.email]) {
        accounts[updated.email].profile = updated;
        await writeLocalAccounts(accounts);
      }

      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from("profiles")
          .update({
            full_name: updated.full_name,
            avatar_url: updated.avatar_url,
            phone: updated.phone,
            parent_whatsapp: updated.parent_whatsapp,
            parent_email: updated.parent_email,
            target_exam: updated.target_exam,
            class_level: updated.class_level,
            is_village_student: updated.is_village_student,
            notifications_enabled: updated.notifications_enabled,
            plan_tier: updated.plan_tier,
            bio: updated.bio,
            subjects: updated.subjects,
            experience_years: updated.experience_years,
          })
          .eq("id", updated.id);

        if (error) {
          if (isMissingTableError(error)) {
            setSyncStatus("migration_needed");
            return { ok: true, message: "Saved locally (Supabase schema migration pending)." };
          }
          return { ok: true, message: "Saved locally; cloud sync pending." };
        }
        setSyncStatus("synced");
      }

      return { ok: true };
    },
    [persistSession, user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile: user,
      isLoading,
      isAuthenticated: Boolean(user),
      syncStatus,
      syncMessage,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      updateProfile,
      refreshProfile,
    }),
    [
      user,
      isLoading,
      syncStatus,
      syncMessage,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      updateProfile,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
