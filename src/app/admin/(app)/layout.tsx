import { redirect } from "next/navigation";
import { isAdminSession } from "@/lib/admin-auth";

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdminSession())) redirect("/admin");
  return children;
}