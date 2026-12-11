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
