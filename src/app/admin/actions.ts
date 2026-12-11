"use server";

import { randomUUID } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { checkCredentials, createSession, destroySession, isAdmin } from "@/lib/auth";
import { CMS_TAG, readBookings, readCmsFresh } from "@/lib/cms/data";
import { writeJson } from "@/lib/cms/store";
import { IG_TAG, checkIgToken, type IgAuth } from "@/lib/instagram";
import type { Booking, BookingStatus, CmsItem, ItemKind, MediaType } from "@/lib/cms/types";

export type ActionState = { ok?: boolean; error?: string; message?: string };

const str = (fd: FormData, k: string, max = 500) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};
const url = (v: string) => (v && (v.startsWith("/") || /^https?:\/\//i.test(v)) ? v : "");
const KINDS: ItemKind[] = ["post", "event", "image", "song"];
const MEDIA: MediaType[] = ["image", "video", "audio"];
const STATUSES: BookingStatus[] = ["new", "confirmed", "declined", "done"];

async function guard() {
  if (!(await isAdmin())) redirect("/admin/login");
}

const fail = (e: unknown): ActionState => ({ error: e instanceof Error ? e.message : "Something went wrong." });

/* ---------- auth ---------- */

export async function login(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!checkCredentials(str(fd, "email"), str(fd, "password", 200))) {
    return { error: "Incorrect email or password." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ---------- content ---------- */

export async function addItem(_: ActionState, fd: FormData): Promise<ActionState> {
  await guard();
  const kind = str(fd, "kind") as ItemKind;
  const title = str(fd, "title", 160);
  if (!KINDS.includes(kind)) return { error: "Choose a content type." };
  if (!title) return { error: "Add a title." };

  const mediaUrl = url(str(fd, "mediaUrl", 1000));
  const mediaType = str(fd, "mediaType") as MediaType;
  const link = url(str(fd, "link", 1000));
  const thumbnail = url(str(fd, "thumbnail", 1000));
  const date = str(fd, "date", 10);

  if (kind === "image" && !mediaUrl && !thumbnail) return { error: "Upload an image or video." };
  if (kind === "event" && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Add the event date." };
  if (kind === "song" && !link && !mediaUrl) return { error: "Add a SoundCloud / Mixcloud / YouTube link or upload audio." };
  if (kind === "post" && !link && !mediaUrl && !thumbnail) return { error: "Add an Instagram post link or upload media." };

  const item: CmsItem = {
    id: randomUUID(),
    kind,
    title,
    subtitle: str(fd, "subtitle", 160) || undefined,
    description: str(fd, "description", 2000) || undefined,
    thumbnail: thumbnail || undefined,
    media: mediaUrl ? { url: mediaUrl, type: MEDIA.includes(mediaType) ? mediaType : "image" } : undefined,
    link: link || undefined,
    date: date || undefined,
    venue: str(fd, "venue", 160) || undefined,
    city: str(fd, "city", 120) || undefined,
    createdAt: new Date().toISOString(),
  };

  try {
    const data = await readCmsFresh();
    data.items.unshift(item);
    await writeJson("content.json", data);
  } catch (e) {
    return fail(e);
  }
  updateTag(CMS_TAG);
  return { ok: true };
}

export async function removeItem(id: string): Promise<ActionState> {
  await guard();
  try {
    const data = await readCmsFresh();
    data.items = data.items.filter((i) => i.id !== id);
    await writeJson("content.json", data);
  } catch (e) {
    return fail(e);
  }
  updateTag(CMS_TAG);
  return { ok: true };
}

/** Hide or show a piece of built-in site content (keyed by its link / file path). */
export async function setHidden(key: string, hide: boolean): Promise<ActionState> {
  await guard();
  const k = key.trim().slice(0, 300);
  if (!k) return { error: "Missing item." };
  try {
    const data = await readCmsFresh();
    const set = new Set(data.hidden);
    if (hide) set.add(k);
    else set.delete(k);
    data.hidden = [...set];
    await writeJson("content.json", data);
  } catch (e) {
    return fail(e);
  }
  updateTag(CMS_TAG);
  return { ok: true };
}

export async function saveSettings(_: ActionState, fd: FormData): Promise<ActionState> {
  await guard();
  const email = str(fd, "bookingEmail", 200);
  const whatsapp = str(fd, "whatsapp", 30).replace(/[^\d+]/g, "");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Booking email looks invalid." };
  try {
    const data = await readCmsFresh();
    data.settings = { bookingEmail: email, whatsapp };
    await writeJson("content.json", data);
  } catch (e) {
    return fail(e);
  }
  updateTag(CMS_TAG);
  return { ok: true };
}

/* ---------- bookings ---------- */

export async function addBooking(_: ActionState, fd: FormData): Promise<ActionState> {
  await guard();
  const b: Booking = {
    id: randomUUID(),
    name: str(fd, "name", 120),
    email: str(fd, "email", 200),
    phone: str(fd, "phone", 40) || undefined,
    date: str(fd, "date", 10),
    location: str(fd, "location", 200),
    message: str(fd, "message", 4000),
    status: (STATUSES.includes(str(fd, "status") as BookingStatus) ? str(fd, "status") : "confirmed") as BookingStatus,
    source: "admin",
    createdAt: new Date().toISOString(),
  };
  if (!b.name || !b.date) return { error: "Add at least a client name and a date." };
  try {
    const list = await readBookings();
    list.unshift(b);
    await writeJson("bookings.json", list);
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

export async function setBookingStatus(id: string, status: BookingStatus): Promise<ActionState> {
  await guard();
  if (!STATUSES.includes(status)) return { error: "Invalid status." };
  try {
    const list = await readBookings();
    await writeJson("bookings.json", list.map((b) => (b.id === id ? { ...b, status } : b)));
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

export async function removeBooking(id: string): Promise<ActionState> {
  await guard();
  try {
    const list = await readBookings();
    await writeJson("bookings.json", list.filter((b) => b.id !== id));
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

/* ---------- instagram ---------- */

export async function connectInstagram(_: ActionState, fd: FormData): Promise<ActionState> {
  await guard();
  const token = str(fd, "igToken", 1000).replace(/\s+/g, "");
  if (!token) return { error: "Paste the Instagram access token." };
  try {
    const { username, mediaCount } = await checkIgToken(token);
    const now = new Date();
    await writeJson("instagram.json", {
      token,
      username,
      savedAt: now.toISOString(),
      refreshedAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + 60 * 24 * 3600 * 1000).toISOString(),
    } satisfies IgAuth);
    updateTag(IG_TAG);
    return { ok: true, message: `Connected @${username} · ${mediaCount} posts — they are now in the gallery.` };
  } catch (e) {
    return fail(e);
  }
}

export async function disconnectInstagram(): Promise<ActionState> {
  await guard();
  try {
    await writeJson("instagram.json", null);
  } catch (e) {
    return fail(e);
  }
  updateTag(IG_TAG);
  return { ok: true };
}
