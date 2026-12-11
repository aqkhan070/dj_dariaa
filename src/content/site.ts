/**
 * Single source of truth for all site content.
 *
 * SOURCES (all published by the artist herself, Dec 2026)
 * - Bio, genres: official SoundCloud profile (soundcloud.com/djdariadxb)
 * - Residency, "born and raised": Instagram bio (@dj.daria.dxb)
 * - Photos: SoundCloud profile photo + track artwork, Mixcloud profile photo,
 *   YouTube live-set thumbnail. Mix covers: Mixcloud uploads.
 * Nothing (events, awards, clients, testimonials) is invented.
 */

export type MediaSlot = {
  /** Path under /public, e.g. "/media/portrait.jpg". null = placeholder. */
  src: string | null;
  alt: string;
  /** Shown on the placeholder so editors know what belongs here. */
  placeholder: string;
  kind?: "image" | "video";
  poster?: string;
  /** CSS object-position, e.g. "50% 20%". */
  position?: string;
};

export type Social = { id: string; label: string; handle: string; url: string };

export const socials: Social[] = [
  { id: "instagram", label: "Instagram", handle: "@dj.daria.dxb", url: "https://www.instagram.com/dj.daria.dxb" },
  { id: "soundcloud", label: "SoundCloud", handle: "djdariadxb", url: "https://soundcloud.com/djdariadxb" },
  { id: "mixcloud", label: "Mixcloud", handle: "dj_dariaa99", url: "https://www.mixcloud.com/dj_dariaa99/" },
  { id: "youtube", label: "YouTube", handle: "Live sets", url: "https://www.youtube.com/playlist?list=PLG_fMHxSVkzs" },
  { id: "tiktok", label: "TikTok", handle: "@youronlytruedasha", url: "https://www.tiktok.com/@youronlytruedasha" },
  { id: "threads", label: "Threads", handle: "@dj.daria.dxb", url: "https://www.threads.com/@dj.daria.dxb" },
];

export const site = {
  name: "DARYA",
  fullName: "Darya Alizadeh",
  handle: "@dj.daria.dxb",
  label: ["Dubai", "International DJ", "Open Format"],

  links: {
    instagram: "https://www.instagram.com/dj.daria.dxb",
    soundcloud: "https://soundcloud.com/djdariadxb",
    mixcloud: "https://www.mixcloud.com/dj_dariaa99/",
    youtube: "https://www.youtube.com/playlist?list=PLG_fMHxSVkzs",
  },

  /** No public booking email is published. Add one here to show it. */
  bookingEmail: null as string | null,

  hero: {
    /** Optional: authorised performance clip, e.g. "/media/hero.mp4". */
    video: null as string | null,
    /** Still from her official YouTube live set, used as a dark backdrop. */
    image: "/media/daria-live.jpg" as string | null,
  },

  about: {
    intro:
      "An international DJ based in Dubai — born and raised in the UAE, performing worldwide since 2022.",
    body: [
      "Darya launched her career in Kazakhstan and has since developed a distinctive sound and an energetic, crowd-focused style. Drawn to driving basslines, hypnotic rhythms and infectious energy, she builds musical journeys that connect with the room.",
      "Known for her versatility and ability to read the crowd, she brings her signature energy to clubs, luxury venues, festivals, private events and international stages — and holds a residency at @miamiedubai.",
    ],
    facts: [
      { k: "Name", v: "Darya Alizadeh" },
      { k: "Base", v: "Dubai, UAE" },
      { k: "Performing", v: "Since 2022" },
      { k: "Residency", v: "@miamiedubai" },
      { k: "Favourite sound", v: "Techno Bounce" },
    ],
    portrait: {
      src: "/media/daria-portrait.jpg",
      alt: "Portrait of DJ Darya",
      placeholder: "Authentic portrait",
      position: "50% 30%",
    } as MediaSlot,
  },

  music: {
    featured: {
      title: "DJaneMag UAE × Live Nation UAE",
      artist: "DJ Darya",
      blurb: "An Afro House journey — deep rhythms, hypnotic grooves, powerful percussion and driving Afro Tech.",
      url: "https://soundcloud.com/djdariadxb/djanemag-uae-x-live-nation-uae",
      trackId: "2441548194",
      artwork: "/media/daria-djanemag.jpg",
    },
    genres: ["Afro House", "Melodic House", "Indie Dance", "Tech House", "Deep House", "Techno Bounce", "Open Format"],
    /** Real uploads on mixcloud.com/dj_dariaa99 (newest first). */
    mixes: [
      { title: "Open Format Mix Vol.1", date: "2026-05", key: "/dj_dariaa99/rec-2026-05-14/", cover: "/media/mixes/mix-1.jpg" },
      { title: "March Mix Vol.1 2024", date: "2024-04", key: "/dj_dariaa99/march-mix-vol1-2024/", cover: "/media/mixes/mix-2.jpg" },
      { title: "Summer Mix — Sunset Chill Vibes", date: "2023-05", key: "/dj_dariaa99/chill-vibes/", cover: "/media/mixes/mix-3.jpg" },
      { title: "Deep House Mix", date: "2022-11", key: "/dj_dariaa99/deep-house-mix/", cover: "/media/mixes/mix-4.jpg" },
      { title: "Best of Organic Melodic House", date: "2022-10", key: "/dj_dariaa99/melodic-organic/", cover: "/media/mixes/mix-5.jpg" },
      { title: "Best of Afro House", date: "2022-10", key: "/dj_dariaa99/best-of-afro-house/", cover: "/media/mixes/mix-6.jpg" },
      { title: "Best of Commercial House", date: "2022-10", key: "/dj_dariaa99/modern-house/", cover: "/media/mixes/mix-7.jpg" },
    ],
  },

  events: {
    residency: { venue: "@miamiedubai", city: "Dubai", role: "Resident DJ" },
    youtube: {
      playlistId: "PLG_fMHxSVkzs",
      title: "Live Sets & Performances",
      thumb: "/media/daria-live.jpg",
    },
    /**
     * Add confirmed past or upcoming dates here. Left empty on purpose.
     * Example: { date: "2027-01-24", title: "…", venue: "…", city: "Dubai" }
     */
    dates: [] as { date: string; title: string; venue: string; city: string }[],
    media: [
      { src: "/media/darya-closeup.jpg", alt: "DJ Darya close-up", placeholder: "Performance photo", position: "50% 40%" },
    ] as MediaSlot[],
  },

  gallery: [
    { src: "/media/daria-djanemag.jpg", alt: "DJ Darya — DJaneMag UAE × Live Nation UAE showcase", placeholder: "", position: "50% 30%" },
    { src: "/media/daria-live.jpg", alt: "DJ Darya live set", placeholder: "", position: "50% 40%" },
    { src: "/media/daria-portrait.jpg", alt: "DJ Darya portrait", placeholder: "", position: "50% 25%" },
  ] as MediaSlot[],
};

/** "Moments together" — GITEX Global TechCation (files supplied by the site owner). */
export const moments = {
  title: "GITEX Global",
  subtitle: "TechCation · Dubai",
  photo: { src: "/media/gitex-together.jpg", alt: "DJ Darya with a guest at the GITEX Global TechCation booth" },
  videos: [
    { src: "/media/3.mp4", poster: "/media/posters/3.jpg", label: "Decks" },
    { src: "/media/4.mp4", poster: "/media/posters/4.jpg", label: "Vibes" },
    { src: "/media/2.mp4", poster: "/media/posters/2.jpg", label: "Backstage" },
  ],
};

export const nav = [
  { id: "about", label: "About" },
  { id: "music", label: "Music" },
  { id: "events", label: "Events" },
  { id: "gallery", label: "Gallery" },
  { id: "booking", label: "Booking" },
] as const;
