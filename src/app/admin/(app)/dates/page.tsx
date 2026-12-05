import { PickupDatesAdmin } from "@/components/admin/PickupDatesAdmin";
import { getAppConfig } from "@/lib/config";

export default async function AdminDatesPage() {
  const config = await getAppConfig();
  return <PickupDatesAdmin initial={config} />;
}