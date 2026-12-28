import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminSession,
  type AdminSessionPayload,
} from "@/lib/server/adminAuth";

export async function getAdminPageSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSession(token);
}

export async function requireAdminPage(): Promise<AdminSessionPayload> {
  const session = await getAdminPageSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
