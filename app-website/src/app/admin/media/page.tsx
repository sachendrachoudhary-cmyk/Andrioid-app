import { requireAdminPage } from "../_lib/requireAdminPage";
import { AdminShell } from "../_components/AdminShell";
import { MediaClient } from "./MediaClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="Cloudinary Media Library"
      pageSubtitle="Inspect live Cloudinary assets cross-referenced with Student & Teacher uploads, edit tags, or bulk delete"
    >
      <MediaClient />
    </AdminShell>
  );
}
