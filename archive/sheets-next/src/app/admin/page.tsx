import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminPasswordSetup } from "@/components/admin/AdminPasswordSetup";
import { isAdminPasswordConfigured, isAdminSession } from "@/lib/admin-auth";

export default async function AdminPage() {
  if (await isAdminSession()) redirect("/admin/dates");
  if (!isAdminPasswordConfigured()) return <AdminPasswordSetup />;
  return <AdminLoginForm />;
}