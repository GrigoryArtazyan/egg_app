import { LocationsAdmin } from "@/components/admin/LocationsAdmin";
import { getAppConfig } from "@/lib/config";

export default async function AdminLocationsPage() {
  const config = await getAppConfig();
  return <LocationsAdmin initial={config} />;
}