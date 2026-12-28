import { requireAdminPage } from "../_lib/requireAdminPage";
import { AdminShell } from "../_components/AdminShell";
import { TeachersListClient } from "./TeachersListClient";

export const dynamic = "force-dynamic";

export default async function AdminTeachersPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="Teacher Profile Management"
      pageSubtitle="Inspect mentors, edit teacher profiles, track paid student sessions, and manage Google Meet schedules"
    >
      <TeachersListClient />
    </AdminShell>
  );
}
