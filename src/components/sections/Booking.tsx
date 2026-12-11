"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Loader2, Phone } from "lucide-react";
import { phoneDigits, site } from "@/content/site";
import type { Settings } from "@/lib/cms/types";
import { useReveal } from "@/lib/useReveal";
import { SectionHeading } from "../ui/SectionHeading";
import { CTA } from "../ui/CTA";
import { SocialIcon } from "../ui/SocialIcon";

type Status = "idle" | "sending" | "sent" | "fallback" | "error";
type Fields = "name" | "email" | "phone" | "date" | "location" | "message";

const fields: { id: Fields; label: string; type?: string; span?: string; auto?: string }[] = [
  { id: "name", label: "Name", auto: "name" },
  { id: "email", label: "Email", type: "email", auto: "email" },
  { id: "phone", label: "Phone / WhatsApp", type: "tel", auto: "tel" },
  { id: "date", label: "Event date", type: "date" },
  { id: "location", label: "Event location", span: "sm:col-span-2" },
];

/** Forward the inquiry to the booking inbox (FormSubmit, no account needed). */
async function emailInquiry(to: string, d: Record<string, string>) {
  try {
    await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        _subject: `Booking inquiry — ${d.name} · ${d.date}`,
        _template: "table",
        _captcha: "false",
        _replyto: d.email,
        Name: d.name,
        Email: d.email,
        Phone: d.phone,
        "Event date": d.date,
        Location: d.location,
        Message: d.message,
      }),
    });
  } catch {
    /* saved in the admin panel anyway */
  }
}

export function Booking({ settings }: { settings: Settings }) {
  const wa = phoneDigits(settings.whatsapp);
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({});
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    setStatus("sending");
    setErrors({});
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        if (json.notify) await emailInquiry(json.notify, data);
        setStatus("sent");
        (e.target as HTMLFormElement).reset();
        return;
      }
      if (res.status === 422) {
        setErrors(json.errors ?? {});
        setStatus("idle");
        return;
      }
      if (json.error === "not_configured") {
        setDraft(
          `Booking inquiry — DJ Darya\n\nName: ${data.name}\nEmail: ${data.email}\nDate: ${data.date}\nLocation: ${data.location}\n\n${data.message}`,
        );
        setStatus("fallback");
        return;
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  const copy = async () => {
    await navigator.clipboard.writeText(draft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputCls =
    "peer w-full border-0 border-b border-bone/20 bg-transparent px-0 pt-6 pb-3 text-lg text-bone outline-none transition-colors placeholder:text-transparent focus:border-crimson focus-visible:outline-none [color-scheme:dark] aria-[invalid=true]:border-crimson";
  const labelCls =
    "pointer-events-none absolute top-6 left-0 origin-left text-[11px] tracking-[0.3em] text-mute uppercase transition-all duration-300 peer-focus:top-0 peer-focus:text-[9px] peer-focus:text-crimson peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[9px]";

  return (
    <section ref={ref} id="booking" aria-labelledby="booking-h" className="relative overflow-hidden bg-ink py-28 md:py-44">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(70%_60%_at_20%_100%,rgb(112_13_27/0.45),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-[1440px] grid-cols-12 gap-x-6 gap-y-16 px-5 md:px-10">
        <div className="col-span-12 lg:col-span-5">
          <SectionHeading
            id="booking-h"
            index="05"
            kicker="Booking"
            lines={["Book", <span key="d" className="text-crimson">Darya.</span>]}
          />
          <p data-reveal className="mt-10 max-w-md text-[15px] leading-relaxed text-mute">
            Club nights, private events and international dates. Share the essentials and the team will come
            back to you.
          </p>
          <div data-reveal className="mt-10 space-y-3 text-[11px] tracking-[0.3em] uppercase">
            <a href={site.links.instagramDm} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-bone/85 hover:text-crimson">
              <SocialIcon id="instagram" tone="brand" className="size-5" /> DM {site.handle}
            </a>
            {wa && (
              <>
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-bone/85 hover:text-crimson">
                  <SocialIcon id="whatsapp" tone="brand" className="size-5" /> WhatsApp {settings.whatsapp}
                </a>
                <a href={`tel:+${wa}`} className="flex items-center gap-3 text-bone/85 hover:text-crimson">
                  <Phone className="size-5 text-crimson" strokeWidth={1.5} /> Call
                </a>
              </>
            )}
            {settings.bookingEmail && (
              <a href={`mailto:${settings.bookingEmail}`} className="block normal-case tracking-[0.15em] text-bone/85 hover:text-crimson">
                {settings.bookingEmail}
              </a>
            )}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <AnimatePresence mode="wait">
            {status === "sent" ? (
              <motion.div key="sent" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border-t border-crimson pt-10" role="status">
                <p className="font-display text-6xl text-bone">Received.</p>
                <p className="mt-4 text-mute">Thank you — your inquiry is in. Expect a reply soon.</p>
                <button type="button" onClick={() => setStatus("idle")} className="mt-8 text-[11px] tracking-[0.3em] text-bone uppercase underline decoration-crimson underline-offset-8">
                  Send another
                </button>
              </motion.div>
            ) : status === "fallback" ? (
              <motion.div key="fallback" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border-t border-bone/15 pt-10" role="status">
                <p className="font-display text-5xl text-bone">Almost there.</p>
                <p className="mt-4 max-w-md text-mute">
                  The booking inbox isn’t connected yet. Copy your inquiry and send it to Darya on Instagram or WhatsApp.
                </p>
                <pre className="mt-6 max-h-48 overflow-auto border border-bone/10 bg-char/60 p-4 text-xs whitespace-pre-wrap text-bone/80" data-lenis-prevent>
                  {draft}
                </pre>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={copy} className="inline-flex items-center gap-2 border border-bone/25 px-5 py-3 text-[11px] tracking-[0.3em] text-bone uppercase hover:border-crimson">
                    {copied ? <Check className="size-4 text-crimson" /> : <Copy className="size-4" strokeWidth={1.5} />}
                    {copied ? "Copied" : "Copy inquiry"}
                  </button>
                  <CTA href={site.links.instagramDm}>Instagram DM</CTA>
                  {wa && (
                    <CTA variant="ghost" href={`https://wa.me/${wa}?text=${encodeURIComponent(draft)}`}>
                      WhatsApp
                    </CTA>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" exit={{ opacity: 0, y: -10 }} onSubmit={onSubmit} noValidate className="grid grid-cols-2 gap-x-8 gap-y-8">
                {fields.map((f) => (
                  <div key={f.id} data-reveal className={`relative col-span-2 ${f.span ?? "sm:col-span-1"}`}>
                    <input
                      id={f.id}
                      name={f.id}
                      type={f.type ?? "text"}
                      autoComplete={f.auto}
                      required={f.id !== "phone"}
                      placeholder=" "
                      aria-invalid={!!errors[f.id]}
                      aria-describedby={errors[f.id] ? `${f.id}-err` : undefined}
                      className={`${inputCls} ${f.type === "date" ? "[&:not(:focus)]:text-transparent [&:valid]:!text-bone" : ""}`}
                    />
                    <label htmlFor={f.id} className={`${labelCls} ${f.type === "date" ? "!top-0 !text-[9px]" : ""}`}>
                      {f.label}
                    </label>
                    {errors[f.id] && (
                      <p id={`${f.id}-err`} className="mt-2 text-xs text-crimson">
                        {errors[f.id]}
                      </p>
                    )}
                  </div>
                ))}
                <div data-reveal className="relative col-span-2">
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    required
                    placeholder=" "
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? "message-err" : undefined}
                    className={`${inputCls} resize-none`}
                    data-lenis-prevent
                  />
                  <label htmlFor="message" className={labelCls}>
                    Message — venue, set length, expected crowd
                  </label>
                  {errors.message && (
                    <p id="message-err" className="mt-2 text-xs text-crimson">
                      {errors.message}
                    </p>
                  )}
                </div>
                {/* honeypot */}
                <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

                <div data-reveal className="col-span-2 flex flex-wrap items-center gap-6 pt-2">
                  <CTA type="submit" disabled={status === "sending"}>
                    {status === "sending" ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin" /> Sending
                      </span>
                    ) : (
                      "Send inquiry"
                    )}
                  </CTA>
                  {status === "error" && (
                    <p role="alert" className="text-sm text-crimson">
                      Something went wrong. Please try again, or DM on Instagram / WhatsApp.
                    </p>
                  )}
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
