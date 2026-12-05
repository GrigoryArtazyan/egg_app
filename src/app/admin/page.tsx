import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isAdminSession } from "@/lib/admin-auth";

export default async function AdminPage() {
  if (await isAdminSession()) redirect("/admin/dates");
  return <AdminLoginForm />;
}