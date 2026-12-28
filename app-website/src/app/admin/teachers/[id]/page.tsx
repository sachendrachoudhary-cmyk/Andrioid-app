import { requireAdminPage } from "../../_lib/requireAdminPage";
import { AdminShell } from "../../_components/AdminShell";
import { TeacherDetailClient } from "./TeacherDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminTeacherDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminPage();
  const { id } = await props.params;

  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="Teacher Profile Details"
      pageSubtitle="Edit mentor credentials, inspect connected paid students, Google Meet links, and activity logs"
    >
      <TeacherDetailClient teacherId={id} />
    </AdminShell>
  );
}
