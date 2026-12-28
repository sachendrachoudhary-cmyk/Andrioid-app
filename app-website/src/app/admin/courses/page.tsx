import { requireAdminPage } from "../_lib/requireAdminPage";
import { AdminShell } from "../_components/AdminShell";
import { CoursesClient } from "./CoursesClient";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="Course Builder & Student Publisher"
      pageSubtitle="Author structured PCMB/Entrance courses and publish directly to selected Student dashboards or all students"
    >
      <CoursesClient />
    </AdminShell>
  );
}
