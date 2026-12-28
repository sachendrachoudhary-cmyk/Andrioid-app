import { requireAdminPage } from "../../_lib/requireAdminPage";
import { AdminShell } from "../../_components/AdminShell";
import { StudentDetailClient } from "./StudentDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminStudentDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminPage();
  const { id } = await props.params;

  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="Student Profile & Progress"
      pageSubtitle="Edit student settings, parent WhatsApp/email, village flag, linked mentor, and Sunday test history"
    >
      <StudentDetailClient studentId={id} />
    </AdminShell>
  );
}
