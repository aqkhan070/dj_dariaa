"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { upload, uploadPresigned } from "@vercel/blob/client";
import {
  CalendarDays,
  Check,
  Download,
  Eye,
  EyeOff,
  ExternalLink,
  ImageIcon,
  Inbox,
  Loader2,
  LogOut,
  Music,
  Newspaper,
  Settings as Cog,
  Trash2,
  Upload,
} from "lucide-react";
import type { Booking, BookingStatus, CmsItem, ItemKind, Settings } from "@/lib/cms/types";
import {
  addBooking,
  addItem,
  connectInstagram,
  disconnectInstagram,
  logout,
  removeBooking,
  removeItem,
  saveSettings,
  setBookingStatus,
  setHidden,
  type ActionState,
} from "./actions";
import { site } from "@/content/site";
import { IgPhoto } from "@/components/ui/IgPhoto";

/** Built-in site content per tab: Instagram links and bundled photos that live in the site code. */
type Builtin = { key: string; kind: "instagram" | "image" | "video"; preview?: string; label: string };
const BUILTIN: Partial<Record<ItemKind, Builtin[]>> = {
  post: site.instagram.posts.map((u) => ({ key: u, kind: "instagram", label: u.replace(/^https:\/\/www\.instagram\.com/, "") })),
  image: [
    ...site.instagram.gallery.map((u) => ({ key: u, kind: "instagram" as const, label: u.replace(/^https:\/\/www\.instagram\.com/, "") })),
    ...site.gallery.map((t) => ({
      key: t.src,
      kind: (t.kind === "video" ? "video" : "image") as Builtin["kind"],
      preview: t.kind === "video" ? t.poster : t.src,
      label: t.tag || t.alt,
    })),
  ],
};

type Tab = ItemKind | "bookings" | "settings";

const TABS: { id: Tab; label: string; icon: typeof Music }[] = [
  { id: "bookings", label: "Bookings", icon: Inbox },
  { id: "post", label: "Posts", icon: Newspaper },
  { id: "event", label: "Events", icon: CalendarDays },
  { id: "image", label: "Gallery", icon: ImageIcon },
  { id: "song", label: "Songs", icon: Music },
  { id: "settings", label: "Settings", icon: Cog },
];

const HELP: Record<ItemKind, string> = {
  post: "Paste an Instagram post / reel link to embed the full post, or upload your own image / video with a caption.",
  event: "Shows in Events (dated list) and its image / video in the Gallery.",
  image: "Photos and videos for the Pinterest-style gallery.",
  song: "SoundCloud, Mixcloud or YouTube link — or upload an audio file. Appears at the top of the Music list.",
};

type IgStatus = { connected: boolean; username: string | null; expiresAt: string | null; fromEnv: boolean };

type Props = {
  instagram: IgStatus;
  items: CmsItem[];
  hidden: string[];
  settings: Settings;
  bookings: Booking[];
  uploadMode: "blob" | "presigned" | "local";
  readOnly: boolean;
};

export function AdminApp({ items, hidden, settings, bookings, uploadMode, readOnly, instagram }: Props) {
  const [tab, setTab] = useState<Tab>("bookings");
  const fresh = bookings.filter((b) => b.status === "new").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-10">
      <header className="flex items-center justify-between gap-4 border-b border-bone/10 pb-6">
        <div>
          <p className="text-[10px] tracking-[0.35em] text-crimson uppercase">DJ Darya · Admin</p>
          <h1 className="font-display text-4xl leading-none md:text-5xl">Control room</h1>
        </div>
        <div className="flex items-center gap-3">
          <a href="/" target="_blank" className="hidden items-center gap-2 text-[10px] tracking-[0.3em] text-mute uppercase hover:text-bone sm:inline-flex">
            View site <ExternalLink className="size-3.5" />
          </a>
          <form action={logout}>
            <button type="submit" className="inline-flex items-center gap-2 rounded-full border border-bone/15 px-4 py-2 text-[10px] tracking-[0.3em] uppercase hover:border-crimson">
              <LogOut className="size-3.5" /> Logout
            </button>
          </form>
        </div>
      </header>

      {readOnly && (
        <p className="mt-6 border border-crimson/50 bg-wine/20 p-4 text-sm leading-relaxed">
          <strong>Storage not connected.</strong> On Vercel the disk is read-only. Open Vercel → this project → Storage →
          Create <em>Blob</em> store (public) → Connect to project, then redeploy. After that, everything you add here is saved.
        </p>
      )}

      <nav className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:px-0">
        {TABS.map((t) => {
          const count =
            t.id === "bookings"
              ? bookings.length
              : t.id === "settings"
                ? null
                : items.filter((i) => i.kind === t.id).length + (BUILTIN[t.id]?.filter((b) => !hidden.includes(b.key)).length ?? 0);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] tracking-[0.2em] uppercase transition-colors ${
                tab === t.id ? "border-crimson bg-crimson" : "border-bone/15 text-bone/80 hover:border-bone/40"
              }`}
            >
              <t.icon className="size-4" strokeWidth={1.5} />
              {t.label}
              {count != null && <span className="opacity-60">{count}</span>}
              {t.id === "bookings" && fresh > 0 && <span className="rounded-full bg-bone px-1.5 text-[9px] text-ink">{fresh} new</span>}
            </button>
          );
        })}
      </nav>

      <div className="mt-8">
        {tab === "bookings" && <Bookings bookings={bookings} />}
        {tab === "settings" && (
          <div className="grid gap-8 lg:grid-cols-2">
            <InstagramCard ig={instagram} />
            <SettingsForm settings={settings} />
          </div>
        )}
        {tab !== "bookings" && tab !== "settings" && (
          <>
            <ContentTab key={tab} kind={tab} items={items.filter((i) => i.kind === tab)} uploadMode={uploadMode} />
            {BUILTIN[tab] && <BuiltinList key={`b-${tab}`} list={BUILTIN[tab]} hidden={hidden} />}
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- shared bits ---------------- */

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="text-[10px] tracking-[0.3em] text-mute uppercase">{label}</span>
      <div className="mt-2">{children}</div>
      {hint && <span className="mt-1 block text-xs text-mute/80">{hint}</span>}
    </label>
  );
}

function Status({ state, okText = "Saved" }: { state: ActionState; okText?: string }) {
  if (state.error) return <p role="alert" className="text-sm text-crimson">{state.error}</p>;
  if (state.ok)
    return (
      <p role="status" className="inline-flex items-center gap-2 text-sm text-emerald-400">
        <Check className="size-4" /> {state.message ?? okText}
      </p>
    );
  return null;
}

function Uploader({
  name,
  accept,
  mode,
  onType,
  label,
}: {
  name: string;
  accept: string;
  mode: "blob" | "presigned" | "local";
  onType?: (t: "image" | "video" | "audio") => void;
  label: string;
}) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [err, setErr] = useState("");

  async function onFile(file: File) {
    setErr("");
    setBusy(true);
    setPct(0);
    try {
      let out: string;
      if (mode !== "local") {
        const res = await (mode === "presigned" ? uploadPresigned : upload)(`uploads/${file.name}`, file, {
          access: "public",
          handleUploadUrl: "/api/admin/upload",
          multipart: file.size > 20 * 1024 * 1024,
          onUploadProgress: (p) => setPct(Math.round(p.percentage)),
        });
        out = res.url;
      } else {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Upload failed.");
        out = json.url;
      }
      setUrl(out);
      onType?.(file.type.startsWith("video") ? "video" : file.type.startsWith("audio") ? "audio" : "image");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  const isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(url);
  const isAudio = /\.(mp3|wav|m4a|aac|ogg)(\?|$)/i.test(url);

  return (
    <Field label={label}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          name={name}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Upload a file or paste a URL"
          className="adm-input flex-1"
        />
        <label className="adm-btn cursor-pointer whitespace-nowrap">
          {busy ? (
            <>
              <Loader2 className="size-4 animate-spin" /> {pct ? `${pct}%` : "Uploading"}
            </>
          ) : (
            <>
              <Upload className="size-4" /> Upload
            </>
          )}
          <input type="file" accept={accept} className="sr-only" disabled={busy} onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        </label>
      </div>
      {err && <p className="mt-2 text-sm text-crimson">{err}</p>}
      {url && !isAudio && (
        <div className="mt-3 w-40 overflow-hidden rounded border border-bone/10 bg-char">
          {isVideo ? (
            <video src={url} muted playsInline className="block w-full" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="block w-full" />
          )}
        </div>
      )}
      {url && isAudio && <audio src={url} controls className="mt-3 w-full" />}
    </Field>
  );
}

/* ---------------- content ---------------- */

function ContentTab({ kind, items, uploadMode }: { kind: ItemKind; items: CmsItem[]; uploadMode: "blob" | "presigned" | "local" }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(addItem, {});
  const [mediaType, setMediaType] = useState<"image" | "video" | "audio">(kind === "song" ? "audio" : "image");
  const [formKey, setFormKey] = useState(0);
  const lastOk = useRef(state);

  // Reset the form after a successful save.
  useEffect(() => {
    if (state !== lastOk.current && state.ok) setFormKey((k) => k + 1);
    lastOk.current = state;
  }, [state]);

  const title = { post: "New post", event: "New event", image: "New gallery item", song: "New song / mix" }[kind];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,420px)_1fr]">
      <form key={formKey} action={action} className="space-y-5 self-start border border-bone/10 bg-char/40 p-5 md:p-6">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="mediaType" value={mediaType} />
        <div>
          <h2 className="font-display text-3xl leading-none">{title}</h2>
          <p className="mt-2 text-sm text-mute">{HELP[kind]}</p>
        </div>

        <Field label="Title *">
          <input name="title" required className="adm-input" />
        </Field>
        <Field label={kind === "event" ? "Header / tagline" : "Header / subtitle"}>
          <input name="subtitle" className="adm-input" />
        </Field>

        {kind === "event" && (
          <div className="grid grid-cols-2 gap-4">
            <Field label="Date *">
              <input name="date" type="date" required className="adm-input [color-scheme:dark]" />
            </Field>
            <Field label="City">
              <input name="city" defaultValue="Dubai" className="adm-input" />
            </Field>
            <div className="col-span-2">
              <Field label="Venue">
                <input name="venue" className="adm-input" />
              </Field>
            </div>
          </div>
        )}

        {(kind === "post" || kind === "song" || kind === "event") && (
          <Field
            label={kind === "post" ? "Instagram post link" : kind === "song" ? "SoundCloud / Mixcloud / YouTube link" : "Link (tickets, post…)"}
            hint={kind === "post" ? "e.g. https://www.instagram.com/p/XXXX/ — shows the complete post." : undefined}
          >
            <input name="link" type="url" placeholder="https://" className="adm-input" />
          </Field>
        )}

        <Uploader name="thumbnail" accept="image/*" mode={uploadMode} label="Thumbnail / cover image" />
        <Uploader
          name="mediaUrl"
          accept={kind === "song" ? "audio/*" : "image/*,video/*"}
          mode={uploadMode}
          onType={setMediaType}
          label={kind === "song" ? "Audio file (optional)" : "Main image or video"}
        />

        {kind !== "image" && (
          <Field label="Description">
            <textarea name="description" rows={3} className="adm-input resize-y" />
          </Field>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={pending} className="adm-btn">
            {pending ? <Loader2 className="size-4 animate-spin" /> : "Publish"}
          </button>
          <Status state={state} okText="Published — live on the site" />
        </div>
      </form>

      <div>
        <p className="mb-4 text-[10px] tracking-[0.35em] text-mute uppercase">
          Added from admin · {items.length}
        </p>
        {items.length === 0 ? (
          <p className="border border-dashed border-bone/15 p-10 text-center text-sm text-mute">Nothing added yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((i) => (
              <ItemCard key={i.id} item={i} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

const STEP = 24;

/** Built-in content with live previews and a Hide / Show switch. */
function BuiltinList({ list, hidden }: { list: Builtin[]; hidden: string[] }) {
  const [shown, setShown] = useState(STEP);
  const [filter, setFilter] = useState<"all" | "live" | "hidden">("all");
  const rows = list.filter((b) => filter === "all" || (filter === "hidden") === hidden.includes(b.key));
  const live = list.filter((b) => !hidden.includes(b.key)).length;
  return (
    <section className="mt-14 border-t border-bone/10 pt-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl leading-none">On the site</h2>
          <p className="mt-2 text-sm text-mute">
            {live} live · {list.length - live} hidden — built-in content and the Instagram links. Hide anything you don’t want shown.
          </p>
        </div>
        <div className="flex gap-2">
          {(["all", "live", "hidden"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilter(f);
                setShown(STEP);
              }}
              className={`rounded-full border px-4 py-2 text-[10px] tracking-[0.28em] uppercase ${filter === f ? "border-crimson bg-crimson" : "border-bone/15 text-bone/75 hover:border-bone/40"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="border border-dashed border-bone/15 p-10 text-center text-sm text-mute">Nothing here.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {rows.slice(0, shown).map((b) => (
            <BuiltinCard key={b.key} item={b} off={hidden.includes(b.key)} />
          ))}
        </ul>
      )}
      {shown < rows.length && (
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={() => setShown((n) => n + STEP)} className="rounded-full border border-bone/20 px-6 py-3 text-[10px] tracking-[0.3em] uppercase hover:border-crimson">
            Show more ({rows.length - shown})
          </button>
        </div>
      )}
    </section>
  );
}

function BuiltinCard({ item, off }: { item: Builtin; off: boolean }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  return (
    <li className={`overflow-hidden border bg-char/40 transition-opacity ${off ? "border-bone/5 opacity-45" : "border-bone/10"}`}>
      <div className="relative bg-char">
        {item.kind === "instagram" ? (
          <IgPhoto url={item.key} alt={item.label} />
        ) : item.preview ? (
          <div className="relative aspect-[4/5]">
            <Image src={item.preview} alt="" fill sizes="300px" className="object-cover" />
            {item.kind === "video" && <span className="absolute top-2 left-2 bg-ink/70 px-2 py-1 text-[9px] tracking-[0.25em] uppercase">Video</span>}
          </div>
        ) : (
          <div className="grid aspect-[4/5] place-items-center text-[10px] tracking-[0.3em] text-mute uppercase">{item.kind}</div>
        )}
        {off && <span className="absolute inset-x-0 top-0 bg-ink/80 py-1.5 text-center text-[9px] tracking-[0.3em] text-crimson uppercase">Hidden</span>}
      </div>
      <div className="flex items-center justify-between gap-2 p-3">
        {item.kind === "instagram" ? (
          <a href={item.key} target="_blank" rel="noreferrer" className="truncate text-xs text-bone/70 hover:underline">
            {item.label}
          </a>
        ) : (
          <span className="truncate text-xs text-bone/70">{item.label}</span>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              setErr("");
              const r = await setHidden(item.key, !off);
              if (r.error) setErr(r.error);
            })
          }
          className={`inline-flex shrink-0 items-center gap-1.5 text-[10px] tracking-[0.25em] uppercase ${off ? "text-bone hover:text-crimson" : "text-crimson hover:text-bone"}`}
        >
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : off ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
          {off ? "Show" : "Hide"}
        </button>
      </div>
      {err && <p className="px-3 pb-3 text-xs text-crimson">{err}</p>}
    </li>
  );
}

function ItemCard({ item }: { item: CmsItem }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  const cover = item.thumbnail ?? (item.media?.type === "image" ? item.media.url : undefined);
  return (
    <li className="overflow-hidden border border-bone/10 bg-char/40">
      <div className="relative aspect-[4/3] bg-char">
        {cover ? (
          <Image src={cover} alt="" fill sizes="300px" unoptimized={!cover.startsWith("/media/")} className="object-cover" />
        ) : item.media?.type === "video" ? (
          <video src={item.media.url} muted playsInline className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full place-items-center text-[10px] tracking-[0.3em] text-mute uppercase">
            {item.link?.includes("instagram") ? "Instagram embed" : item.media?.type ?? "No image"}
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="font-display text-2xl leading-none">{item.title}</p>
        <p className="mt-1 truncate text-xs text-mute">
          {[item.date, item.venue, item.city, item.subtitle].filter(Boolean).join(" · ") || new Date(item.createdAt).toLocaleDateString()}
        </p>
        {item.link && (
          <a href={item.link} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-bone/70 underline-offset-4 hover:underline">
            {item.link}
          </a>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!confirm(`Remove “${item.title}” from the site?`)) return;
            start(async () => {
              const r = await removeItem(item.id);
              if (r.error) setErr(r.error);
            });
          }}
          className="mt-3 inline-flex items-center gap-2 text-[10px] tracking-[0.3em] text-crimson uppercase hover:text-bone"
        >
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />} Remove
        </button>
        {err && <p className="mt-2 text-xs text-crimson">{err}</p>}
      </div>
    </li>
  );
}

/* ---------------- bookings ---------------- */

const STATUS_STYLE: Record<BookingStatus, string> = {
  new: "bg-crimson text-bone",
  confirmed: "bg-emerald-500/90 text-ink",
  declined: "bg-bone/15 text-bone/70",
  done: "bg-bone/80 text-ink",
};

function Bookings({ bookings }: { bookings: Booking[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(addBooking, {});
  const [filter, setFilter] = useState<BookingStatus | "all">("all");
  const [formKey, setFormKey] = useState(0);
  const last = useRef(state);
  useEffect(() => {
    if (state !== last.current && state.ok) setFormKey((k) => k + 1);
    last.current = state;
  }, [state]);

  const list = bookings.filter((b) => filter === "all" || b.status === filter);
  const download = () => {
    const blob = new Blob([JSON.stringify(bookings, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `bookings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,380px)]">
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(["all", "new", "confirmed", "done", "declined"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full border px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase ${filter === f ? "border-bone bg-bone text-ink" : "border-bone/15 text-bone/70"}`}
              >
                {f} {f === "all" ? bookings.length : bookings.filter((b) => b.status === f).length}
              </button>
            ))}
          </div>
          <button type="button" onClick={download} className="inline-flex items-center gap-2 text-[10px] tracking-[0.3em] text-mute uppercase hover:text-bone">
            <Download className="size-3.5" /> JSON
          </button>
        </div>
        {list.length === 0 ? (
          <p className="border border-dashed border-bone/15 p-10 text-center text-sm text-mute">
            No bookings yet. Inquiries from the website form land here automatically.
          </p>
        ) : (
          <ul className="space-y-3">
            {list.map((b) => (
              <BookingRow key={b.id} b={b} />
            ))}
          </ul>
        )}
      </div>

      <form key={formKey} action={action} className="space-y-4 self-start border border-bone/10 bg-char/40 p-5 md:p-6">
        <h2 className="font-display text-3xl leading-none">Add booking</h2>
        <p className="text-sm text-mute">Booked by phone, WhatsApp or DM? Log it here.</p>
        <Field label="Client name *">
          <input name="name" required className="adm-input" />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Event date *">
            <input name="date" type="date" required className="adm-input [color-scheme:dark]" />
          </Field>
          <Field label="Status">
            <select name="status" defaultValue="confirmed" className="adm-input">
              <option value="new">New</option>
              <option value="confirmed">Confirmed</option>
              <option value="done">Done</option>
              <option value="declined">Declined</option>
            </select>
          </Field>
        </div>
        <Field label="Email">
          <input name="email" type="email" className="adm-input" />
        </Field>
        <Field label="Phone / WhatsApp">
          <input name="phone" className="adm-input" />
        </Field>
        <Field label="Location / venue">
          <input name="location" className="adm-input" />
        </Field>
        <Field label="Notes">
          <textarea name="message" rows={3} className="adm-input resize-y" />
        </Field>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={pending} className="adm-btn">
            {pending ? <Loader2 className="size-4 animate-spin" /> : "Save booking"}
          </button>
          <Status state={state} />
        </div>
      </form>
    </div>
  );
}

function BookingRow({ b }: { b: Booking }) {
  const [pending, start] = useTransition();
  const wa = b.phone?.replace(/\D/g, "");
  return (
    <li className="border border-bone/10 bg-char/40 p-4 md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-3xl leading-none">{b.name}</p>
          <p className="mt-1 text-xs tracking-[0.15em] text-mute uppercase">
            {b.date} · {b.location || "—"} · {b.source === "website" ? "Website form" : "Added by admin"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-[9px] tracking-[0.2em] uppercase ${STATUS_STYLE[b.status]}`}>{b.status}</span>
          <select
            aria-label="Change status"
            value={b.status}
            disabled={pending}
            onChange={(e) => start(async () => void (await setBookingStatus(b.id, e.target.value as BookingStatus)))}
            className="adm-input !w-auto !py-1 text-xs"
          >
            <option value="new">New</option>
            <option value="confirmed">Confirmed</option>
            <option value="done">Done</option>
            <option value="declined">Declined</option>
          </select>
          <button
            type="button"
            aria-label="Delete booking"
            disabled={pending}
            onClick={() => confirm(`Delete booking from ${b.name}?`) && start(async () => void (await removeBooking(b.id)))}
            className="p-2 text-mute hover:text-crimson"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
          </button>
        </div>
      </div>
      {b.message && <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-bone/85">{b.message}</p>}
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
        {b.email && (
          <a href={`mailto:${b.email}`} className="text-bone/80 hover:text-crimson">
            {b.email}
          </a>
        )}
        {b.phone && (
          <a href={`tel:${b.phone}`} className="text-bone/80 hover:text-crimson">
            {b.phone}
          </a>
        )}
        {wa && (
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="text-emerald-400 hover:text-bone">
            WhatsApp
          </a>
        )}
        <span className="text-mute">Received {new Date(b.createdAt).toLocaleString()}</span>
      </div>
    </li>
  );
}

/* ---------------- settings ---------------- */

function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveSettings, {});
  return (
    <form action={action} className="max-w-xl space-y-5 border border-bone/10 bg-char/40 p-5 md:p-6">
      <h2 className="font-display text-3xl leading-none">Contact settings</h2>
      <Field
        label="Booking email"
        hint="Website booking inquiries are emailed here (first inquiry sends a one-time activation email from FormSubmit — click Activate). They are always saved under Bookings too."
      >
        <input name="bookingEmail" type="email" defaultValue={settings.bookingEmail} placeholder="bookings@…" className="adm-input" />
      </Field>
      <Field label="WhatsApp / call number" hint="International format, e.g. +971569112828. Leave empty to hide WhatsApp & Call buttons.">
        <input name="whatsapp" defaultValue={settings.whatsapp} className="adm-input" />
      </Field>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="adm-btn">
          {pending ? <Loader2 className="size-4 animate-spin" /> : "Save"}
        </button>
        <Status state={state} okText="Saved — live on the site" />
      </div>
    </form>
  );
}

/* ---------------- instagram ---------------- */

function InstagramCard({ ig }: { ig: IgStatus }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(connectInstagram, {});
  const [busy, start] = useTransition();
  return (
    <div className="space-y-5 self-start border border-bone/10 bg-char/40 p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-3xl leading-none">Instagram feed</h2>
        <span className={`rounded-full px-2.5 py-1 text-[9px] tracking-[0.2em] uppercase ${ig.connected ? "bg-emerald-500/90 text-ink" : "bg-crimson text-bone"}`}>
          {ig.connected ? "Connected" : "Not connected"}
        </span>
      </div>
      {ig.connected ? (
        <p className="text-sm text-mute">
          {ig.username ? `@${ig.username} — ` : ""}all posts show automatically in the Gallery and refresh every hour.
          {ig.expiresAt && !ig.fromEnv && ` Token renews automatically (current one valid until ${new Date(ig.expiresAt).toLocaleDateString()}).`}
          {ig.fromEnv && " Using INSTAGRAM_ACCESS_TOKEN from the environment."}
        </p>
      ) : (
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-mute">
          <li>In the Instagram app: make @dj.daria.dxb a <b className="text-bone">Professional</b> account (Creator or Business) if it isn’t already.</li>
          <li>
            Go to <b className="text-bone">developers.facebook.com</b> → My Apps → Create app → add <b className="text-bone">Instagram</b> (“API setup with Instagram login”).
          </li>
          <li>Under “Generate access tokens” click <b className="text-bone">Add account</b>, log in as @dj.daria.dxb, then <b className="text-bone">Generate token</b>.</li>
          <li>Paste the token below and press Connect.</li>
        </ol>
      )}
      <form action={action} className="space-y-3">
        <input name="igToken" placeholder={ig.connected ? "Paste a new token to replace" : "IGAA…"} className="adm-input font-mono text-xs" autoComplete="off" />
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={pending} className="adm-btn">
            {pending ? <Loader2 className="size-4 animate-spin" /> : ig.connected ? "Replace token" : "Connect"}
          </button>
          {ig.connected && !ig.fromEnv && (
            <button
              type="button"
              disabled={busy}
              onClick={() => confirm("Disconnect Instagram? Posts will disappear from the gallery.") && start(async () => void (await disconnectInstagram()))}
              className="text-[10px] tracking-[0.3em] text-crimson uppercase hover:text-bone"
            >
              Disconnect
            </button>
          )}
          <Status state={state} />
        </div>
      </form>
    </div>
  );
}
