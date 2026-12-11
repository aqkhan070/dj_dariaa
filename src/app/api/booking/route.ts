/**
 * Booking inquiries.
 *
 * Delivery is configured with an environment variable so no inbox is
 * hard-coded: set BOOKING_WEBHOOK_URL to any endpoint that accepts JSON
 * (Zapier/Make/Slack/Formspree/your own mailer). Without it the API
 * responds 503 and the form offers Instagram DM as a fallback.
 */

type Inquiry = {
  name: string;
  email: string;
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

  const data: Inquiry = {
    name: clip(body.name, 120),
    email: clip(body.email, 200),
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

  const hook = process.env.BOOKING_WEBHOOK_URL;
  if (!hook) {
    return Response.json(
      { ok: false, error: "not_configured" },
      { status: 503 },
    );
  }

  try {
    const res = await fetch(hook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "booking_inquiry", ...data, receivedAt: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(String(res.status));
  } catch {
    return Response.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
