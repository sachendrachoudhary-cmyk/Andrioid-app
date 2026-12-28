import { requireAdminPage } from "../_lib/requireAdminPage";
import { AdminShell } from "../_components/AdminShell";
import { TestsClient } from "./TestsClient";

export const dynamic = "force-dynamic";

export default async function AdminTestsPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="All-India Tests Upload & Analytics"
      pageSubtitle="Create 100-mark Sunday All-India Tests, inspect national rank leaderboards, and check student answer sheets"
    >
      <TestsClient />
    </AdminShell>
  );
}
