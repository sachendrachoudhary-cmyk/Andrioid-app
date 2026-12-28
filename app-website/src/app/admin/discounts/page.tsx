import { requireAdminPage } from "../_lib/requireAdminPage";
import { AdminShell } from "../_components/AdminShell";
import { DiscountsClient } from "./DiscountsClient";

export const dynamic = "force-dynamic";

export default async function AdminDiscountsPage() {
  const session = await requireAdminPage();
  return (
    <AdminShell
      adminEmail={session.email}
      pageTitle="Discount Code Manager"
      pageSubtitle="Generate random GYAVU & Village Student discount codes, manage validity windows, and inspect redemptions"
    >
      <DiscountsClient />
    </AdminShell>
  );
}
