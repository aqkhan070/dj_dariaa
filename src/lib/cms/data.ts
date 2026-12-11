import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readJson } from "./store";
import { defaultSettings, type Booking, type CmsData } from "./types";

export const CMS_TAG = "cms";

/** Public content — cached and prerendered; refreshed when the admin saves. */
export async function getCms(): Promise<CmsData> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("hours");
  return readCmsFresh();
}

/** Uncached read, for the admin and for writes. */
export async function readCmsFresh(): Promise<CmsData> {
  const data = await readJson<Partial<CmsData>>("content.json", {});
  return {
    items: Array.isArray(data.items) ? data.items : [],
    settings: { ...defaultSettings, ...(data.settings ?? {}) },
    hidden: Array.isArray(data.hidden) ? data.hidden.filter((k): k is string => typeof k === "string") : [],
  };
}

export async function readBookings(): Promise<Booking[]> {
  const list = await readJson<Booking[]>("bookings.json", []);
  return Array.isArray(list) ? list : [];
}
