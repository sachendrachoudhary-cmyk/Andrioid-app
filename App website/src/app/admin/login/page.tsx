import { redirect } from "next/navigation";
import { getAdminPageSession } from "../_lib/requireAdminPage";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminPageSession();
  if (session) {
    redirect("/admin");
  }
  return <LoginForm />;
}
