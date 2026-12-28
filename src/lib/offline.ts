import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { playSound } from "./sound";

export interface OfflineAssetRecord {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  resourceType: "ncert_pdf" | "diagram" | "concept_notes" | "cheat_sheet" | "pyq";
  remoteUrl: string;
  localUri: string;
  fileName: string;
  sizeBytes: number;
  downloadedAt: string;
}

const MANIFEST_KEY = "gyavu_offline_manifest_v1";

function getOfflineDir(): Directory {
  const dir = new Directory(Paths.document, "gyavu_offline");
  if (!dir.exists) {
    dir.create({ idempotent: true, intermediates: true });
  }
  return dir;
}

function sanitizeFileName(raw: string, fallbackExt: string): string {
  const cleaned = raw
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 72);
  if (!cleaned) return `gyavu_asset_${Date.now()}${fallbackExt}`;
  return cleaned.includes(".") ? cleaned : `${cleaned}${fallbackExt}`;
}

function inferExtension(url: string, resourceType: OfflineAssetRecord["resourceType"]): string {
  const cleanUrl = url.split("?")[0].toLowerCase();
  if (cleanUrl.endsWith(".pdf")) return ".pdf";
  if (cleanUrl.endsWith(".png")) return ".png";
  if (cleanUrl.endsWith(".jpg") || cleanUrl.endsWith(".jpeg")) return ".jpg";
  if (cleanUrl.endsWith(".webp")) return ".webp";
  return resourceType === "diagram" ? ".png" : ".pdf";
}

async function readManifest(): Promise<OfflineAssetRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(MANIFEST_KEY);
    return raw ? (JSON.parse(raw) as OfflineAssetRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeManifest(records: OfflineAssetRecord[]): Promise<void> {
  await AsyncStorage.setItem(MANIFEST_KEY, JSON.stringify(records)).catch(() => {});
}

export async function listOfflineAssets(): Promise<OfflineAssetRecord[]> {
  const records = await readManifest();
  if (Platform.OS === "web") return records;

  const valid: OfflineAssetRecord[] = [];
  for (const item of records) {
    try {
      const f = new File(item.localUri);
      if (f.exists) {
        valid.push({
          ...item,
          sizeBytes: typeof f.size === "number" ? f.size : item.sizeBytes,
        });
      }
    } catch {
      // skip invalid file reference
    }
  }

  if (valid.length !== records.length) {
    await writeManifest(valid);
  }
  return valid;
}

export async function isDownloadedOffline(id: string): Promise<OfflineAssetRecord | null> {
  const all = await listOfflineAssets();
  return all.find((item) => item.id === id) ?? null;
}

export async function downloadForOffline(params: {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  resourceType: OfflineAssetRecord["resourceType"];
  remoteUrl: string;
}): Promise<OfflineAssetRecord> {
  const dir = getOfflineDir();
  const ext = inferExtension(params.remoteUrl, params.resourceType);
  const fileName = sanitizeFileName(`${params.id}_${params.title}`, ext);
  const destination = new File(dir, fileName);

  const downloaded = await File.downloadFileAsync(params.remoteUrl, destination, {
    idempotent: true,
  });

  const sizeBytes = typeof downloaded.size === "number" ? downloaded.size : 0;
  const record: OfflineAssetRecord = {
    id: params.id,
    title: params.title,
    subject: params.subject,
    chapter: params.chapter,
    resourceType: params.resourceType,
    remoteUrl: params.remoteUrl,
    localUri: downloaded.uri,
    fileName,
    sizeBytes,
    downloadedAt: new Date().toISOString(),
  };

  const existing = await readManifest();
  const updated = [record, ...existing.filter((item) => item.id !== params.id)];
  await writeManifest(updated);
  playSound("success");
  return record;
}

export async function openOfflineAsset(target: OfflineAssetRecord | string): Promise<void> {
  const uri = typeof target === "string" ? target : target.localUri;
  const file = new File(uri);
  if (!file.exists) {
    throw new Error("Downloaded file not found on device.");
  }

  try {
    const previewable = await File.canPreview(file);
    if (previewable) {
      await File.preview(file, {
        title: typeof target === "string" ? file.name : target.title,
      });
      return;
    }
  } catch {
    // Fall back to system share/open sheet
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      dialogTitle: typeof target === "string" ? file.name : target.title,
    });
  }
}

export async function removeOfflineAsset(id: string): Promise<void> {
  const existing = await readManifest();
  const found = existing.find((item) => item.id === id);
  if (found) {
    try {
      const f = new File(found.localUri);
      if (f.exists) {
        f.delete();
      }
    } catch {
      // ignore fs error
    }
  }
  await writeManifest(existing.filter((item) => item.id !== id));
}

export async function clearAllOfflineAssets(): Promise<void> {
  try {
    const dir = new Directory(Paths.document, "gyavu_offline");
    if (dir.exists) {
      dir.delete();
    }
  } catch {
    // ignore
  }
  await writeManifest([]);
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function useOfflineLibrary() {
  const [items, setItems] = useState<OfflineAssetRecord[]>([]);
  const [downloadingIds, setDownloadingIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listOfflineAssets();
      setItems(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const download = useCallback(
    async (params: Parameters<typeof downloadForOffline>[0]) => {
      setDownloadingIds((prev) => ({ ...prev, [params.id]: true }));
      try {
        const rec = await downloadForOffline(params);
        setItems((prev) => [rec, ...prev.filter((i) => i.id !== rec.id)]);
        return rec;
      } finally {
        setDownloadingIds((prev) => {
          const next = { ...prev };
          delete next[params.id];
          return next;
        });
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    await removeOfflineAsset(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const isOffline = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items]
  );

  const totalBytes = items.reduce((acc, item) => acc + (item.sizeBytes || 0), 0);

  return {
    items,
    loading,
    downloadingIds,
    totalBytes,
    refresh,
    download,
    remove,
    open: openOfflineAsset,
    isOffline,
  };
}
