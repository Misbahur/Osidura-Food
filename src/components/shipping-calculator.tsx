"use client";

import { useState } from "react";
import { MapPin, Calculator, AlertTriangle, CheckCircle } from "lucide-react";
import { formatIDR } from "@/lib/format";
import { useT } from "@/lib/use-t";

const STORE_LAT = -7.2899853416849885;
const STORE_LON = 112.77399066835642;
const MIN_DISTANCE_KM = 4;
const RATE_PER_KM = 2500;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Haversine distance in km between two lat/lon points. */
function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Extract lat/lon from common Google Maps link formats. */
function parseMapsCoords(url: string): { lat: number; lon: number } | null {
  const coordinateFrom = (latValue: string, lonValue: string) => {
    const lat = Number(latValue);
    const lon = Number(lonValue);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      lat >= -90 &&
      lat <= 90 &&
      lon >= -180 &&
      lon <= 180
    ) {
      return { lat, lon };
    }
    return null;
  };

  const sources: string[] = [];
  try {
    const u = new URL(url);
    const queryCoords = u.searchParams.get("q") ?? u.searchParams.get("query");
    if (queryCoords) sources.push(queryCoords);
    sources.push(url, u.pathname, u.hash);
  } catch {
    sources.push(url);
  }

  for (const source of sources) {
    const placeCoords = source.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/i);
    if (placeCoords) {
      const parsed = coordinateFrom(placeCoords[1], placeCoords[2]);
      if (parsed) return parsed;
    }

    const mapCenter = source.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
    if (mapCenter) {
      const parsed = coordinateFrom(mapCenter[1], mapCenter[2]);
      if (parsed) return parsed;
    }

    const pair = source.match(/(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
    if (pair) {
      const parsed = coordinateFrom(pair[1], pair[2]);
      if (parsed) return parsed;
    }
  }

  return null;
}

export function ShippingCalculator() {
  const t = useT();
  const [mapsLink, setMapsLink] = useState("");
  const [result, setResult] = useState<{
    distance: number;
    cost: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [calculating, setCalculating] = useState(false);

  const handleCalculate = async () => {
    setError(null);
    setResult(null);
    setCalculating(true);

    try {
      let coords = parseMapsCoords(mapsLink.trim());
      if (!coords) {
        let response: Response;
        try {
          response = await fetch("/api/maps/resolve", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: mapsLink.trim() }),
          });
        } catch {
          setError(t("ongkir.resolveError"));
          return;
        }

        if (!response.ok) {
          setError(t("ongkir.invalidMaps"));
          return;
        }

        let resolved: unknown;
        try {
          resolved = await response.json();
        } catch {
          setError(t("ongkir.resolveError"));
          return;
        }

        if (
          typeof resolved !== "object" ||
          resolved === null ||
          !("url" in resolved) ||
          typeof resolved.url !== "string"
        ) {
          setError(t("ongkir.resolveError"));
          return;
        }

        coords = parseMapsCoords(resolved.url);
      }

      if (!coords) {
        setError(t("ongkir.invalidMaps"));
        return;
      }

      const distance = haversineKm(STORE_LAT, STORE_LON, coords.lat, coords.lon);
      const billableDistance = Math.max(distance, MIN_DISTANCE_KM);
      const cost = Math.round(billableDistance * RATE_PER_KM);

      setResult({ distance, cost });
    } finally {
      setCalculating(false);
    }
  };

  return (
    <section className="container-page py-12">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {t("ongkir.title")}
          </h1>
          <p className="mt-1.5 text-sm text-muted">{t("ongkir.subtitle")}</p>
        </div>

        <div className="card-surface p-6 md:p-8 rounded-2xl">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-foreground">
                {t("ongkir.mapsLabel")}
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={mapsLink}
                  onChange={(e) => setMapsLink(e.target.value)}
                  placeholder={t("ongkir.mapsPlaceholder")}
                  className="w-full rounded-xl border border-border bg-surface pl-10 pr-4 py-2.5 text-sm outline-none transition-colors focus:border-brand placeholder:text-muted"
                />
              </div>
              <p className="mt-1 text-xs text-muted">
                {t("ongkir.mapsHint")}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCalculate}
              disabled={calculating}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:opacity-60"
            >
              {calculating ? (
                <div className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <Calculator className="size-4" />
              )}
              {t("ongkir.calculate")}
            </button>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-brand-soft/50 p-3 text-brand-strong">
              <AlertTriangle className="size-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {result && result.distance < MIN_DISTANCE_KM && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-accent/50 p-3 text-deep">
              <AlertTriangle className="size-4" />
              <span className="text-sm font-medium">
                {t("ongkir.pickupRecommendation").replace(
                  "{km}",
                  result.distance.toFixed(2),
                )}
              </span>
            </div>
          )}

          {result && (
            <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-brand p-6 bg-brand-soft/50 text-center">
              <CheckCircle className="size-6 text-brand-strong" />
              <div className="text-left">
                <div className="flex items-baseline gap-1 text-sm text-muted">
                  <span>{t("ongkir.distanceLabel")}</span>
                  <span className="font-semibold text-foreground">
                    {t("ongkir.distanceValue").replace("{km}", result.distance.toFixed(2))}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {t("ongkir.distanceNote")}
                </p>
                <p className="text-xs text-muted">
                  {t("ongkir.minDistance")}
                </p>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-xl font-bold text-foreground">
                    {t("ongkir.costValue").replace("{price}", formatIDR(result.cost))}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {t("ongkir.priceDisclaimer")}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
