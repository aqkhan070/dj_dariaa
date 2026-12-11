/**
 * Single source of truth for all site content.
 *
 * SOURCES (all published by the artist herself, Dec 2026)
 * - Bio, genres: official SoundCloud profile (soundcloud.com/djdariadxb)
 * - Residency, "born and raised", roots, follower count: Instagram bio (@dj.daria.dxb)
 * - "Began my career in Kazakhstan…", "Music is everything": Mixcloud bio
 * - "DJ from 🇰🇿 based in 🇦🇪": Threads bio
 * - WhatsApp number: printed on her own Mixcloud mix covers (editable in /admin)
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

export type GalleryTile = {
  src: string;
  alt: string;
  w: number;
  h: number;
  tag: string;
  kind?: "image" | "video";
  poster?: string;
  /** Instagram post link (opens from the lightbox). */
  href?: string;
  /** Instagram permalink rendered as a cropped official embed (photo only). */
  embed?: string;
};

export type Social = {
  id: string;
  label: string;
  handle: string;
  /** Profile URL (SEO sameAs). */
  url: string;
  /** Where a click goes — Instagram opens her DM inbox directly. */
  href: string;
  action: string;
};

export const socials: Social[] = [
  { id: "instagram", label: "Instagram", handle: "@dj.daria.dxb", url: "https://www.instagram.com/dj.daria.dxb", href: "https://ig.me/m/dj.daria.dxb", action: "Message" },
  { id: "soundcloud", label: "SoundCloud", handle: "djdariadxb", url: "https://soundcloud.com/djdariadxb", href: "https://soundcloud.com/djdariadxb", action: "Listen" },
  { id: "mixcloud", label: "Mixcloud", handle: "dj_dariaa99", url: "https://www.mixcloud.com/dj_dariaa99/", href: "https://www.mixcloud.com/dj_dariaa99/", action: "Listen" },
  { id: "youtube", label: "YouTube", handle: "Live sets", url: "https://www.youtube.com/playlist?list=PLG_fMHxSVkzs", href: "https://www.youtube.com/playlist?list=PLG_fMHxSVkzs", action: "Watch" },
  { id: "tiktok", label: "TikTok", handle: "@youronlytruedasha", url: "https://www.tiktok.com/@youronlytruedasha", href: "https://www.tiktok.com/@youronlytruedasha", action: "Follow" },
  { id: "threads", label: "Threads", handle: "@dj.daria.dxb", url: "https://www.threads.com/@dj.daria.dxb", href: "https://www.threads.com/@dj.daria.dxb", action: "Follow" },
];

/** Digits only, for wa.me / tel: links. */
export const phoneDigits = (n: string) => n.replace(/\D/g, "");

export const site = {
  name: "DARYA",
  fullName: "Darya Alizadeh",
  handle: "@dj.daria.dxb",
  label: ["Dubai", "International DJ", "Open Format"],

  links: {
    instagram: "https://www.instagram.com/dj.daria.dxb",
    instagramDm: "https://ig.me/m/dj.daria.dxb",
    soundcloud: "https://soundcloud.com/djdariadxb",
    mixcloud: "https://www.mixcloud.com/dj_dariaa99/",
    youtube: "https://www.youtube.com/playlist?list=PLG_fMHxSVkzs",
  },

  /** Booking email + WhatsApp are managed in /admin → Settings. */
  instagramFollowers: "43.8K",

  hero: {
    /** Optional: authorised performance clip, e.g. "/media/hero.mp4". */
    video: null as string | null,
    /** Still from her official YouTube live set, used as a dark backdrop. */
    image: "/media/daria-live.jpg" as string | null,
  },

  about: {
    intro:
      "An international DJ based in Dubai — born and raised in the UAE, with roots in Kazakhstan, Iran and Azerbaijan.",
    quote: "Music is everything.",
    body: [
      "Darya began her career in Kazakhstan and now performs across Dubai — an open-format DJ who has since developed a distinctive sound and an energetic, crowd-focused style. Drawn to driving basslines, hypnotic rhythms and infectious energy, she builds musical journeys that connect with the room.",
      "Known for her versatility and ability to read the crowd, she brings her signature energy to clubs, luxury venues, festivals, private events and international stages — and holds a residency at @miamiedubai.",
    ],
    facts: [
      { k: "Name", v: "Darya Alizadeh" },
      { k: "Base", v: "Dubai, UAE" },
      { k: "Roots", v: "Kazakhstan · Iran · Azerbaijan" },
      { k: "Performing", v: "Since 2022" },
      { k: "Residency", v: "@miamiedubai" },
      { k: "Favourite sound", v: "Techno Bounce" },
      { k: "Instagram", v: "43.8K followers" },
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

  /** Pinterest-style gallery (newest admin uploads are added in front). */
  gallery: [
    { src: "/media/daria-djanemag.jpg", alt: "DJ Darya — DJaneMag UAE × Live Nation UAE showcase", w: 1080, h: 1080, tag: "DJaneMag UAE × Live Nation" },
    { src: "/media/daria-live.jpg", alt: "DJ Darya live set", w: 1280, h: 720, tag: "Live set" },
    { src: "/media/darya-closeup.jpg", alt: "DJ Darya close-up", w: 600, h: 800, tag: "Live" },
    { src: "/media/daria-portrait.jpg", alt: "DJ Darya portrait", w: 1400, h: 1400, tag: "Portrait" },
  ] as GalleryTile[],

  /**
   * Her Instagram posts (official embeds, photo only). Carousel posts can be
   * swiped inside the tile. More can be added from /admin → Posts / Gallery.
   */
  instagram: {
    /** Shown in the "On Instagram" posts grid. */
    posts: [
    "https://www.instagram.com/p/DYaAHuptVbO/",
    "https://www.instagram.com/p/Der1txXtGjZ/",
    "https://www.instagram.com/p/DXZremWjcUI/",
    "https://www.instagram.com/p/DUm5DoIk0l4/",
    "https://www.instagram.com/p/DgriOhoTPIX/",
    "https://www.instagram.com/p/DgnaKbgoynm/",
    "https://www.instagram.com/p/DgmZG_nImsP/",
    "https://www.instagram.com/p/DgdDFYzoCKF/",
    "https://www.instagram.com/p/DgV0sSBtRN0/",
    "https://www.instagram.com/p/DgLn-aCNSLz/",
    "https://www.instagram.com/p/DgLNPplNltc/",
    "https://www.instagram.com/p/Df7mZLAN16o/",
    "https://www.instagram.com/p/Df7h5Bqtf2h/",
    "https://www.instagram.com/p/Df2k0TzNe1H/",
    "https://www.instagram.com/p/Dfscc-qtZjV/",
    "https://www.instagram.com/p/DfsX15RtF2G/",
    "https://www.instagram.com/p/DfMd-HuNDjc/",
    "https://www.instagram.com/p/DfSkUDPtFbo/",
    "https://www.instagram.com/p/De-K0ixtZRv/",
    "https://www.instagram.com/p/De2KyJXRoq0/",
    "https://www.instagram.com/p/DaWhRK6s9dF/",
    "https://www.instagram.com/p/DadjvYjh1vs/",
    "https://www.instagram.com/p/DZPhl3YNTVf/",
    "https://www.instagram.com/p/DZS1-QKBUox/",
    "https://www.instagram.com/p/DZK1lOAtlwh/",
    "https://www.instagram.com/p/DZBz1x0s7WF/",
    "https://www.instagram.com/p/DYr95jON9tw/",
    "https://www.instagram.com/p/DYh6TuitHoP/",
    "https://www.instagram.com/p/DYP84TCNfJC/",
    "https://www.instagram.com/p/DYP4dR3NrkR/",
    "https://www.instagram.com/p/C2ZNFEetki0/",
    ],
    /** Shown inside the gallery grid. */
    gallery: [
    "https://www.instagram.com/p/DgwjB3ZjJm7/",
    "https://www.instagram.com/p/DgGIodPDbG7/",
    "https://www.instagram.com/p/DecFNLQDR4k/",
    "https://www.instagram.com/p/DfPzlTvDVW-/",
    "https://www.instagram.com/p/DfP13T0DbJK/",
    "https://www.instagram.com/p/DdjzagzjXof/",
    "https://www.instagram.com/p/DfI4N8ljEB7/",
    "https://www.instagram.com/p/DezjBoJjR4m/",
    "https://www.instagram.com/p/DbS9vu9E3Al/",
    "https://www.instagram.com/p/DZvBzHajdNc/",
    ],
  },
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
  { id: "connect", label: "Connect" },
  { id: "booking", label: "Booking" },
] as const;
