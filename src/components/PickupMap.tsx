import { MapPin } from "lucide-react";
import type { PickupLocation } from "@/lib/locations";
import { directionsUrl, mapEmbedUrl } from "@/lib/locations";

export function PickupMap({ location, when }: { location: PickupLocation; when: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border-2 border-ink bg-paper">
      <iframe
        title={`Map of ${location.name}`}
        src={mapEmbedUrl(location)}
        className="block h-44 w-full border-0 sm:h-56"
        loading="lazy"
      />
      <div className="flex items-start gap-3 border-t-2 border-ink p-4">
        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange" />
        <div className="min-w-0 flex-1">
          <p className="font-bold">{location.name}</p>
          <p className="text-sm text-ink-soft">{location.address}</p>
          <p className="mt-1 text-sm font-semibold">{when}</p>
          <p className="mt-1 text-sm text-ink-soft">{location.spot}</p>
          <a
            href={directionsUrl(location)}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-sm font-semibold underline"
          >
            Open directions in Google Maps
          </a>
        </div>
      </div>
    </div>
  );
}