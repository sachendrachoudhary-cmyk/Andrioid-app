import { requireAdminPage } from "../_lib/requireAdminPage";
import { AdminShell } from "../_components/AdminShell";
import { SettingsClient } from "./SettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="Platform Settings & Sync Automation"
      pageSubtitle="Control the live App Download Link across Web & Mobile apps and manage the weekly 2027/2028 syllabus refresh cron"
    >
      <SettingsClient />
    </AdminShell>
  );
}
