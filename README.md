# DJ DARIA — Official Site

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · GSAP + ScrollTrigger · Framer Motion · Lenis · Lucide.

```bash
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Editing content

All copy, links and media slots live in **`src/content/site.ts`**. Only facts verified
from the public Instagram profile (@dj.daria.dxb) and its linked SoundCloud are used.
Nothing (events, awards, clients, testimonials) is invented.

### Adding authentic photos / video

1. Put authorised files in `public/media/` (e.g. `portrait.jpg`, `hero.mp4`).
2. Set the matching `src` in `site.ts`, e.g. `about.portrait.src = "/media/portrait.jpg"`.
3. Placeholders disappear automatically. Gallery items with `src` open in a lightbox.

| Slot | Where |
| --- | --- |
| `hero.video` / `hero.poster` | Hero background (muted, looping, ~10–15 s, ≤ 4 MB H.264 recommended) |
| `about.portrait` | About section, 4:5 |
| `events.media[0..1]` | Events, 16:11 and 3:4 |
| `gallery[]` | Horizontal gallery; set `kind: "video"` for clips |

### Events

Add confirmed dates to `events.dates` — the list renders only when it has entries.

### Booking

The form posts to `/api/booking`. Set an env var to deliver inquiries:

```
BOOKING_WEBHOOK_URL=https://hooks.zapier.com/...   # or Make, Slack, Formspree, etc.
```

Without it, visitors get a copy-to-clipboard fallback pointing to Instagram DM.
Add a public `bookingEmail` in `site.ts` to show it in the booking section and footer.

## Sound

The ambient intro is synthesized in the browser with the Web Audio API (no audio files,
no licensing). It never autoplays — it starts only from an explicit click, and the
featured mix uses the official SoundCloud embed, loaded on demand. Turning on the mix
stops the ambient bed.

## Motion & accessibility

`prefers-reduced-motion` disables the preloader, smooth scroll, parallax, pinning and
canvas animation. All controls are keyboard-accessible with visible focus states.

## Admin panel (`/admin`)

Sign in at `/admin/login` (credentials are hard-coded in `src/lib/auth.ts`).

- **Bookings**: every website inquiry is saved here, and you can log bookings by hand, change their status, delete them, or download them as JSON.
- **Posts / Events / Gallery / Songs**: add items with a title, header, thumbnail and image, video or audio, or remove them. Built-in content in `src/content/site.ts` always stays on the site.
- **Settings**: the booking email (inquiries are forwarded through FormSubmit, which needs a one-time activation) and the WhatsApp/call number.

**Storage (no database):** content is kept in `data/content.json` and bookings in `data/bookings.json`.
Local uploads go to `data/uploads`. On Vercel the disk is read-only, so create a **Blob** store (Vercel → Storage → Blob, public) and connect it to the project. `BLOB_READ_WRITE_TOKEN` is then set automatically, and the same JSON files and uploads are stored there.
