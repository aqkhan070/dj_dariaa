/**
 * Booking inquiries.
 *
 * Every inquiry is saved to the admin panel (/admin → Bookings), stored as a
 * JSON file. If a booking email is set in /admin → Settings, the browser also
 * forwards the inquiry to that inbox (FormSubmit). An optional
 * BOOKING_WEBHOOK_URL env var receives a JSON copy too.
 */
import { randomUUID } from "node:crypto";
import { readBookings, readCmsFresh } from "@/lib/cms/data";
import { writeJson } from "@/lib/cms/store";
import type { Booking } from "@/lib/cms/types";

type Inquiry = {
  name: string;
  email: string;
  phone: string;
  date: string;
  location: string;
  message: string;
  company?: string; // honeypot
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

export async function POST(request: Request) {
  let body: Partial<Inquiry>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Silently accept bots that fill the hidden field.
  if (clip(body.company, 200)) return Response.json({ ok: true });

  const data = {
    name: clip(body.name, 120),
    email: clip(body.email, 200),
    phone: clip(body.phone, 40),
    date: clip(body.date, 20),
    location: clip(body.location, 200),
    message: clip(body.message, 4000),
  };

  const errors: Record<string, string> = {};
  if (!data.name) errors.name = "Please add your name.";
  if (!EMAIL.test(data.email)) errors.email = "Please add a valid email.";
  if (!data.date) errors.date = "Please choose an event date.";
  if (!data.location) errors.location = "Please add the event location.";
  if (data.message.length < 10) errors.message = "Tell us a little more about the event.";
  if (Object.keys(errors).length) return Response.json({ ok: false, errors }, { status: 422 });

  const booking: Booking = {
    id: randomUUID(),
    ...data,
    phone: data.phone || undefined,
    status: "new",
    source: "website",
    createdAt: new Date().toISOString(),
  };

  let saved = false;
  try {
    const list = await readBookings();
    list.unshift(booking);
    await writeJson("bookings.json", list.slice(0, 2000));
    saved = true;
  } catch {
    /* storage not connected — fall through to the other channels */
  }

  const hook = process.env.BOOKING_WEBHOOK_URL;
  if (hook) {
    try {
      await fetch(hook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: "booking_inquiry", ...booking }),
      });
      saved = true;
    } catch {
      /* ignore */
    }
  }

  const { settings } = await readCmsFresh();
  if (!saved && !settings.bookingEmail) {
    return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
  }
  return Response.json({ ok: true, notify: settings.bookingEmail || null });
}

