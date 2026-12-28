import { requireAdminPage } from "../_lib/requireAdminPage";
import { AdminShell } from "../_components/AdminShell";
import { UsersClient } from "./UsersClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="App Users & Linkage"
      pageSubtitle="Students, Teachers, Parents directories and live Student ↔ Teacher paid mentorship schedules"
    >
      <UsersClient />
    </AdminShell>
  );
}
