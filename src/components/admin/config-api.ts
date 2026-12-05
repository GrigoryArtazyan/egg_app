import type { AppConfig } from "@/lib/admin-types";

export async function fetchAdminConfig(): Promise<AppConfig> {
  const res = await fetch("/api/admin/config");
  if (!res.ok) throw new Error("Failed to load config");
  return res.json();
}

export async function saveAdminConfig(config: AppConfig): Promise<AppConfig> {
  const res = await fetch("/api/admin/config", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  if (!res.ok) throw new Error("Failed to save config");
  return res.json();
}