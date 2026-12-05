"use client";

import { useEffect, useState } from "react";
import { getDefaultCheckoutConfig, type CheckoutConfig } from "@/lib/checkout-config";
import type { PickupLocation } from "@/lib/locations";
import { LOCATION_BY_ID, defaultLocationId } from "@/lib/locations";

export function useCheckoutConfig() {
  const [config, setConfig] = useState<CheckoutConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/config")
      .then(async (r) => {
        const data = (await r.json()) as CheckoutConfig;
        if (!r.ok) throw new Error("Could not load pickup settings");
        if (!data?.locations?.length) throw new Error("Empty pickup settings");
        setConfig(data);
      })
      .catch(() => {
        setConfig(getDefaultCheckoutConfig());
        setError("");
      })
      .finally(() => setLoading(false));
  }, []);

  return { config, loading, error };
}

export function resolvePickupLocation(id: string, config: CheckoutConfig | null): PickupLocation {
  const fromApi = config?.locations.find((l) => l.id === id);
  if (fromApi) {
    return {
      id: fromApi.id,
      name: fromApi.name,
      area: fromApi.area,
      address: fromApi.address,
      time: fromApi.time,
      spot: fromApi.spot,
      lat: fromApi.lat,
      lng: fromApi.lng,
    };
  }
  return LOCATION_BY_ID[id] ?? LOCATION_BY_ID[defaultLocationId()];
}