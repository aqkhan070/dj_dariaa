"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Loader2, Mail, Phone } from "lucide-react";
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
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(50%_60%_at_80%_0%,rgb(181_18_38/0.18),transparent_70%)]" />
      <div aria-hidden data-parallax="14" className="pointer-events-none absolute -right-[4vw] bottom-10 select-none">
        <span className="text-outline font-display text-[30vw] leading-none opacity-60 md:text-[20vw]">BOOK</span>
      </div>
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
          <ul data-reveal className="mt-8 flex flex-wrap gap-2">
            {["Club nights", "Private events", "International"].map((t) => (
              <li key={t} className="rounded-full border border-bone/15 px-3.5 py-2 text-[10px] tracking-[0.28em] text-bone/80 uppercase">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {[
              { key: "ig", href: site.links.instagramDm, ext: true, icon: <SocialIcon id="instagram" tone="brand" className="size-5" />, label: "Instagram DM", sub: site.handle },
              ...(wa
                ? [
                    { key: "wa", href: `https://wa.me/${wa}`, ext: true, icon: <SocialIcon id="whatsapp" tone="brand" className="size-5" />, label: "WhatsApp", sub: settings.whatsapp },
                    { key: "call", href: `tel:+${wa}`, ext: false, icon: <Phone className="size-5 text-crimson" strokeWidth={1.5} />, label: "Call", sub: settings.whatsapp },
                  ]
                : []),
              ...(settings.bookingEmail
                ? [{ key: "mail", href: `mailto:${settings.bookingEmail}`, ext: false, icon: <Mail className="size-5 text-crimson" strokeWidth={1.5} />, label: "Email", sub: settings.bookingEmail }]
                : []),
            ].map((c, i) => (
              <a
                key={c.key}
                data-reveal
                data-delay={i * 0.06}
                href={c.href}
                {...(c.ext ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md transition-[transform,border-color,background-color] duration-500 ease-(--ease-out-expo) hover:-translate-y-0.5 hover:border-crimson/50 hover:bg-white/[0.06]"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-bone/[0.05] ring-1 ring-white/10 transition-transform duration-500 group-hover:scale-110">{c.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] tracking-[0.3em] text-bone uppercase">{c.label}</span>
                  <span className="mt-1 block truncate text-[13px] text-mute">{c.sub}</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-bone/40 transition-transform duration-500 group-hover:rotate-45 group-hover:text-bone" strokeWidth={1.5} />
              </a>
            ))}
          </div>
        </div>

        <div data-reveal className="booking-panel relative col-span-12 rounded-[2rem] p-px lg:col-span-7 lg:col-start-6">
          <div className="relative rounded-[calc(2rem-1px)] border border-white/[0.06] bg-[linear-gradient(160deg,rgb(255_255_255/0.06),rgb(255_255_255/0.015)_40%,rgb(8_8_8/0.6))] p-6 shadow-[0_40px_120px_-40px_rgb(181_18_38/0.45)] backdrop-blur-xl sm:p-8 md:p-12">
          <div className="mb-10 flex items-center justify-between gap-4 border-b border-bone/10 pb-6">
            <p className="font-display text-3xl leading-none text-bone md:text-4xl">Booking inquiry</p>
            <span className="flex items-center gap-2 text-[10px] tracking-[0.3em] text-mute uppercase">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-crimson/70 motion-reduce:animate-none" />
                <span className="relative size-2 rounded-full bg-crimson" />
              </span>
              Open for dates
            </span>
          </div>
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
                  <CTA type="submit" disabled={status === "sending"} className="w-full justify-center shadow-[0_18px_50px_-12px_rgb(181_18_38/0.7)] sm:w-auto">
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
      </div>
    </section>
  );
}
