import { requireAdminPage } from "../_lib/requireAdminPage";
import { AdminShell } from "../_components/AdminShell";
import { StudentsListClient } from "./StudentsListClient";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="Student Profile Management"
      pageSubtitle="Inspect student rosters, filter village students and exam tracks, and drill into per-student analytics"
    >
      <StudentsListClient />
    </AdminShell>
  );
}
