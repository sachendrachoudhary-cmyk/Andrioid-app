import { requireAdminPage } from "./_lib/requireAdminPage";
import { AdminShell } from "./_components/AdminShell";
import { DashboardClient } from "./_components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="Operations Dashboard"
      pageSubtitle="Live Supabase database telemetry, Cloudinary quota usage, platform analytics, and sync health"
    >
      <DashboardClient />
    </AdminShell>
  );
}
