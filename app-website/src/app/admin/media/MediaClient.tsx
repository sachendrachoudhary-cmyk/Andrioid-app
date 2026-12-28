"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Pencil,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import {
  AdminCard,
  ConfirmModal,
  INPUT_CLASS,
  LABEL_CLASS,
  MigrationNotice,
  PRIMARY_BTN_CLASS,
  SECONDARY_BTN_CLASS,
  StatusBadge,
  ToastBanner,
  type ToastState,
  formatBytes,
  formatDateTime,
} from "../_components/ui";

interface MediaAsset {
  public_id: string;
  secure_url: string;
  resource_type: "image" | "raw" | "video";
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  folder: string;
  tags: string[];
  context: Record<string, string>;
  created_at: string;
  db_id: string | null;
  uploader_id: string | null;
  uploader_role: "student" | "teacher" | "admin" | "system";
  uploader_name: string | null;
  uploader_email: string | null;
  context_tag: string | null;
  source: "cloudinary+db" | "cloudinary" | "db";
}

type MediaTab = "all" | "students" | "teachers";

export function MediaClient() {
  const [tab, setTab] = useState<MediaTab>("all");
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [counts, setCounts] = useState({
    all: 0,
    students: 0,
    teachers: 0,
    totalBytes: 0,
  });
  const [cloudinaryConnected, setCloudinaryConnected] = useState(true);
  const [cloudinaryError, setCloudinaryError] = useState<string | null>(null);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "raw" | "video">(
    "all"
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Edit tags/context modal
  const [editAsset, setEditAsset] = useState<MediaAsset | null>(null);
  const [editTags, setEditTags] = useState("");
  const [editContextTag, setEditContextTag] = useState("");
  const [editRole, setEditRole] = useState("student");
  const [savingMeta, setSavingMeta] = useState(false);

  // Lightbox preview
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);

  // Single / Bulk Delete confirm
  const [pendingDeleteItems, setPendingDeleteItems] = useState<MediaAsset[]>(
    []
  );
  const [deleting, setDeleting] = useState(false);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      const data = await res.json();
      setCloudinaryConnected(Boolean(data.cloudinaryConnected));
      setCloudinaryError(data.cloudinaryError ?? null);
      setMigrationRequired(Boolean(data.migrationRequired));
      setAssets(data.assets ?? []);
      setCounts(
        data.counts ?? { all: 0, students: 0, teachers: 0, totalBytes: 0 }
      );
      setSelectedIds([]);
    } catch {
      setToast({
        type: "error",
        message: "Failed to load Cloudinary Media Library.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (tab === "students" && a.uploader_role !== "student") return false;
      if (tab === "teachers" && a.uploader_role !== "teacher") return false;
      if (typeFilter !== "all" && a.resource_type !== typeFilter) return false;
      if (
        q &&
        !`${a.public_id} ${a.folder} ${a.tags.join(" ")} ${a.uploader_name ?? ""} ${a.uploader_email ?? ""} ${a.context_tag ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [assets, tab, typeFilter, search]);

  function toggleSelect(publicId: string) {
    setSelectedIds((prev) =>
      prev.includes(publicId)
        ? prev.filter((id) => id !== publicId)
        : [...prev, publicId]
    );
  }

  function selectAllVisible() {
    const visibleIds = filtered.map((a) => a.public_id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds(Array.from(new Set([...selectedIds, ...visibleIds])));
    }
  }

  function openEditModal(asset: MediaAsset) {
    setEditAsset(asset);
    setEditTags(asset.tags.join(", "));
    setEditContextTag(asset.context_tag ?? "");
    setEditRole(asset.uploader_role);
  }

  async function handleSaveMetadata(e: React.FormEvent) {
    e.preventDefault();
    if (!editAsset) return;
    setSavingMeta(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          public_id: editAsset.public_id,
          resource_type: editAsset.resource_type,
          tags: editTags,
          context_tag: editContextTag,
          uploader_role: editRole,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Could not update Cloudinary metadata.",
        });
      } else {
        setToast({
          type: "success",
          message: `Updated tags & context metadata for ${editAsset.public_id}.`,
        });
        setEditAsset(null);
        await loadMedia();
      }
    } finally {
      setSavingMeta(false);
    }
  }

  async function executeDelete() {
    if (pendingDeleteItems.length === 0) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: pendingDeleteItems.map((item) => ({
            public_id: item.public_id,
            resource_type: item.resource_type,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          message: json.error || "Media deletion failed.",
        });
      } else {
        setToast({
          type: "success",
          message: `Deleted ${json.deletedFromCloudinary?.length ?? 0} asset(s) from Cloudinary and ${json.deletedFromSupabase ?? 0} row(s) from Supabase.`,
        });
        setPendingDeleteItems([]);
        await loadMedia();
      }
    } finally {
      setDeleting(false);
    }
  }

  const selectedAssets = useMemo(
    () => assets.filter((a) => selectedIds.includes(a.public_id)),
    [assets, selectedIds]
  );

  const tabs: Array<{
    key: MediaTab;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: "all",
      label: "All Cloudinary Library",
      count: counts.all,
      icon: ImageIcon,
    },
    {
      key: "students",
      label: "Student Uploads",
      count: counts.students,
      icon: GraduationCap,
    },
    {
      key: "teachers",
      label: "Teacher Uploads",
      count: counts.teachers,
      icon: UserCheck,
    },
  ];

  return (
    <div className="space-y-6">
      <MigrationNotice visible={migrationRequired} />

      {!cloudinaryConnected && cloudinaryError && (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          Cloudinary live fetch notice: {cloudinaryError}
        </div>
      )}

      {/* Tabs + Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-[#00B79E] bg-[#00B79E] text-white"
                    : "border-[#DDE7E4] bg-[#FFFFFF] text-[#3F5350] hover:bg-[#F7FAF9] dark:border-[#2C3332] dark:bg-[#191C1C] dark:text-[#A5B4B1]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#EEF4F2] text-[#011338] dark:bg-[#242929] dark:text-[#F1F5F4]"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <StatusBadge tone="neutral">
            Total Size: {formatBytes(counts.totalBytes)}
          </StatusBadge>
          <button
            type="button"
            onClick={loadMedia}
            className={SECONDARY_BTN_CLASS}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span>Sync Cloudinary</span>
          </button>
        </div>
      </div>

      {/* Filter & Bulk Action Toolbar */}
      <AdminCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative min-w-[220px] flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F827F]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search public_id, folder, tags, or uploader email..."
                className={`${INPUT_CLASS} pl-10`}
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(
                  e.target.value as "all" | "image" | "raw" | "video"
                )
              }
              className="rounded-xl border border-[#DDE7E4] bg-[#F7FAF9] px-3 py-2.5 text-xs font-semibold text-[#011338] dark:border-[#2C3332] dark:bg-[#141717] dark:text-[#F1F5F4]"
            >
              <option value="all">All Formats</option>
              <option value="image">Images & Diagrams</option>
              <option value="raw">PDFs / Raw Files</option>
              <option value="video">Videos</option>
            </select>

            <button
              type="button"
              onClick={selectAllVisible}
              className={SECONDARY_BTN_CLASS}
            >
              {filtered.length > 0 &&
              filtered.every((a) => selectedIds.includes(a.public_id))
                ? "Unselect Visible"
                : `Select All Visible (${filtered.length})`}
            </button>
          </div>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setPendingDeleteItems(selectedAssets)}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-700"
            >
              <Trash2 className="h-4 w-4" />
              <span>Bulk Delete ({selectedIds.length})</span>
            </button>
          )}
        </div>
      </AdminCard>

      {/* Assets Grid */}
      {loading ? (
        <AdminCard className="p-10 text-center text-sm text-[#556966]">
          Fetching live assets from Cloudinary Admin API...
        </AdminCard>
      ) : filtered.length === 0 ? (
        <AdminCard className="p-12 text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-[#00B79E]" />
          <p className="mt-3 font-display text-base font-bold text-[#011338] dark:text-[#F1F5F4]">
            No media assets in this view
          </p>
          <p className="mt-1 text-xs text-[#556966] dark:text-[#9AA8A5]">
            Assets uploaded to Cloudinary from curriculum diagrams, student AI
            doubt photos, and teacher resources appear here automatically.
          </p>
        </AdminCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((asset) => {
            const checked = selectedIds.includes(asset.public_id);
            const isImage = asset.resource_type === "image";
            return (
              <AdminCard
                key={asset.public_id}
                className={`flex flex-col overflow-hidden transition ${
                  checked
                    ? "ring-2 ring-[#00B79E]"
                    : "hover:border-[#00B79E]/50"
                }`}
              >
                {/* Thumbnail / Preview Header */}
                <div className="relative h-44 w-full border-b border-[#DDE7E4] bg-[#F7FAF9] dark:border-[#282E2D] dark:bg-[#141717]">
                  <label className="absolute left-3 top-3 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-[#DDE7E4] bg-[#FFFFFF]/90 shadow-sm dark:border-[#2C3332] dark:bg-[#191C1C]/90">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelect(asset.public_id)}
                      className="h-4 w-4 accent-[#00B79E]"
                    />
                  </label>

                  <div className="absolute right-3 top-3 z-10">
                    <StatusBadge
                      tone={
                        asset.uploader_role === "student"
                          ? "amber"
                          : asset.uploader_role === "teacher"
                            ? "teal"
                            : "neutral"
                      }
                    >
                      {asset.uploader_role}
                    </StatusBadge>
                  </div>

                  {isImage && asset.secure_url ? (
                    <button
                      type="button"
                      onClick={() => setPreviewAsset(asset)}
                      className="h-full w-full"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.secure_url}
                        alt={asset.public_id}
                        loading="lazy"
                        className="h-full w-full object-contain p-2"
                      />
                    </button>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-[#556966]">
                      {asset.resource_type === "video" ? (
                        <Video className="h-9 w-9 text-[#00B79E]" />
                      ) : (
                        <FileText className="h-9 w-9 text-[#00B79E]" />
                      )}
                      <span className="mt-2 font-mono text-xs font-bold uppercase">
                        {asset.format || asset.resource_type}
                      </span>
                    </div>
                  )}
                </div>

                {/* Metadata Body */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div className="space-y-2">
                    <p
                      className="truncate font-mono text-xs font-semibold text-[#011338] dark:text-[#F1F5F4]"
                      title={asset.public_id}
                    >
                      {asset.public_id}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-[#556966] dark:text-[#9AA8A5]">
                      <span>
                        {asset.format?.toUpperCase() || asset.resource_type} ·{" "}
                        {formatBytes(asset.bytes)}
                      </span>
                      {asset.width && asset.height && (
                        <span className="tabular-nums">
                          {asset.width}×{asset.height}
                        </span>
                      )}
                    </div>

                    {/* Uploader Attribution */}
                    {(asset.uploader_name || asset.uploader_email) && (
                      <div className="rounded-lg border border-[#DDE7E4] bg-[#F7FAF9] px-2.5 py-1.5 text-[11px] dark:border-[#2C3332] dark:bg-[#141717]">
                        <span className="text-[#556966] dark:text-[#9AA8A5]">
                          Uploaded by:{" "}
                        </span>
                        {asset.uploader_id &&
                        (asset.uploader_role === "student" ||
                          asset.uploader_role === "teacher") ? (
                          <Link
                            href={`/admin/${asset.uploader_role}s/${asset.uploader_id}`}
                            className="font-semibold text-[#009984] hover:underline"
                          >
                            {asset.uploader_name || asset.uploader_email}
                          </Link>
                        ) : (
                          <span className="font-semibold text-[#011338] dark:text-[#F1F5F4]">
                            {asset.uploader_name || asset.uploader_email}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Tags */}
                    {(asset.tags.length > 0 || asset.context_tag) && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {asset.context_tag && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-[#00B79E]/30 bg-[#E6F8F5] px-1.5 py-0.5 text-[10px] font-semibold text-[#007D6C] dark:bg-[#00B79E]/15 dark:text-[#3EDAC2]">
                            <Tag className="h-2.5 w-2.5" />
                            {asset.context_tag}
                          </span>
                        )}
                        {asset.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[#EEF4F2] px-1.5 py-0.5 text-[10px] font-medium text-[#425552] dark:bg-[#232727] dark:text-[#A5B4B1]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer Actions */}
                  <div className="mt-3 flex items-center justify-between border-t border-[#EEF4F2] pt-3 dark:border-[#242929]">
                    <span className="text-[10px] tabular-nums text-[#6B7E7B]">
                      {formatDateTime(asset.created_at)}
                    </span>
                    <div className="flex items-center gap-1">
                      <a
                        href={asset.secure_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-[#DDE7E4] p-1.5 text-[#556966] hover:border-[#00B79E] hover:text-[#009984] dark:border-[#2C3332]"
                        title="Open original asset"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => openEditModal(asset)}
                        className="rounded-lg border border-[#DDE7E4] p-1.5 text-[#556966] hover:border-[#00B79E] hover:text-[#009984] dark:border-[#2C3332]"
                        title="Edit tags & context"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteItems([asset])}
                        className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                        title="Delete from Cloudinary & DB"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </AdminCard>
            );
          })}
        </div>
      )}

      {/* Edit Tags & Context Metadata Modal */}
      {editAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111313]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] p-6 shadow-editorial-hover dark:border-[#282E2D] dark:bg-[#191C1C]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#011338] dark:text-[#F1F5F4]">
                Edit Cloudinary Tags & Context
              </h3>
              <button
                type="button"
                onClick={() => setEditAsset(null)}
                className="rounded-lg p-1 text-[#556966]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveMetadata} className="space-y-4">
              <div>
                <label className={LABEL_CLASS}>Cloudinary Public ID</label>
                <input
                  type="text"
                  disabled
                  value={editAsset.public_id}
                  className={`${INPUT_CLASS} font-mono text-xs opacity-75`}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Tags (comma-separated)</label>
                <input
                  type="text"
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  placeholder="physics, optics, class12, diagram"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Context Tag / Label</label>
                <input
                  type="text"
                  value={editContextTag}
                  onChange={(e) => setEditContextTag(e.target.value)}
                  placeholder="e.g. Ray Optics Lens Formula"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Attribution Bucket</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="student">Student Upload</option>
                  <option value="teacher">Teacher Upload</option>
                  <option value="admin">Admin Asset</option>
                  <option value="system">System / Curriculum</option>
                </select>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditAsset(null)}
                  className={SECONDARY_BTN_CLASS}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingMeta}
                  className={PRIMARY_BTN_CLASS}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{savingMeta ? "Saving..." : "Update Metadata"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Preview Modal */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111313]/65 p-4 backdrop-blur-sm"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            className="max-h-[88vh] max-w-3xl overflow-hidden rounded-2xl border border-[#DDE7E4] bg-[#FFFFFF] p-4 shadow-editorial-hover dark:border-[#282E2D] dark:bg-[#191C1C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="truncate font-mono text-xs font-bold text-[#011338] dark:text-[#F1F5F4]">
                {previewAsset.public_id}
              </p>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="rounded-lg p-1 text-[#556966]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewAsset.secure_url}
              alt={previewAsset.public_id}
              className="max-h-[72vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        open={pendingDeleteItems.length > 0}
        title={
          pendingDeleteItems.length === 1
            ? "Delete Asset from Cloudinary & DB?"
            : `Bulk Delete ${pendingDeleteItems.length} Assets?`
        }
        description={`This permanently removes ${pendingDeleteItems.length} file(s) from your Cloudinary account AND deletes matching records in Supabase media_assets. This action cannot be undone.`}
        confirmLabel={`Delete ${pendingDeleteItems.length} Asset(s)`}
        busy={deleting}
        onConfirm={executeDelete}
        onCancel={() => setPendingDeleteItems([])}
      />

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
