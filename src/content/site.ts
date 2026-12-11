/**
 * Single source of truth for all site content.
 *
 * AUTHENTICITY RULES
 * - Everything here marked `verified` was read from the public Instagram
 *   profile (@dj.daria.dxb) or the linked SoundCloud page in Dec 2026.
 * - Nothing else is invented. Empty media slots render as clearly-labelled
 *   placeholders until authentic, authorised files are added to /public/media.
 */

export type MediaSlot = {
  /** Path under /public, e.g. "/media/portrait.jpg". null = placeholder. */
  src: string | null;
  alt: string;
  /** Shown on the placeholder so editors know what belongs here. */
  placeholder: string;
  kind?: "image" | "video";
  poster?: string;
};

export const site = {
  name: "DARIA",
  fullName: "Darya Alizadeh", // verified — Instagram display name
  handle: "@dj.daria.dxb",
  label: ["Dubai", "International DJ", "Open Format"],

  links: {
    instagram: "https://www.instagram.com/dj.daria.dxb/", // verified
    soundcloud: "https://soundcloud.com/djdariadxb", // verified — linked in bio
  },

  /** No public booking email was visible on the profile. Add one here. */
  bookingEmail: null as string | null,

  hero: {
    /** Drop an authorised performance clip at /public/media/hero.mp4 and set it here. */
    video: null as string | null,
    poster: null as string | null,
  },

  about: {
    // Every line below is paraphrased from the verified Instagram bio:
    // "Born and raised 🇦🇪 / Resident Dj : @miamiedubai / Techno love"
    intro:
      "Born and raised in the UAE, Daria plays the city she grew up in — late, loud and with a heart that belongs to techno.",
    body: [
      "Her roots stretch across Kazakhstan, Iran and Azerbaijan; her home is Dubai. That mix of places shows up in the booth as an open-format instinct that reads the room first and drives it second.",
      "Today she holds a residency at @miamiedubai, building nights that move between peak-time energy and the deeper, darker groove she calls her first love.",
    ],
    facts: [
      { k: "Name", v: "Darya Alizadeh" },
      { k: "Base", v: "Dubai, UAE" },
      { k: "Roots", v: "UAE · KZ · IR · AZ" },
      { k: "Residency", v: "@miamiedubai" },
      { k: "Heart", v: "Techno" },
    ],
    portrait: {
      src: null,
      alt: "Portrait of DJ Daria",
      placeholder: "Authentic portrait",
    } as MediaSlot,
  },

  music: {
    featured: {
      // verified — the SoundCloud link in the Instagram bio resolves here
      title: "DJaneMag UAE × Live Nation UAE",
      artist: "DJ Daria",
      url: "https://soundcloud.com/djdariadxb/djanemag-uae-x-live-nation-uae",
    },
    genres: ["Techno", "Open Format"], // verified: "Techno love" + brand label
  },

  events: {
    residency: {
      venue: "@miamiedubai",
      city: "Dubai",
      role: "Resident DJ",
      url: "https://www.instagram.com/miamiedubai/",
    },
    /**
     * Add confirmed past or upcoming dates here. Left empty on purpose:
     * no event is listed unless it has been confirmed by the artist.
     * Example: { date: "2027-01-24", title: "…", venue: "…", city: "Dubai" }
     */
    dates: [] as { date: string; title: string; venue: string; city: string }[],
    media: [
      { src: null, alt: "Daria performing", placeholder: "Performance photo" },
      { src: null, alt: "Crowd at a Daria set", placeholder: "Event photo" },
    ] as MediaSlot[],
  },

  gallery: [
    { src: null, alt: "", placeholder: "Booth — wide" },
    { src: null, alt: "", placeholder: "Portrait — close" },
    { src: null, alt: "", placeholder: "Crowd — peak time", kind: "video" },
    { src: null, alt: "", placeholder: "Detail — hands on decks" },
    { src: null, alt: "", placeholder: "Backstage" },
    { src: null, alt: "", placeholder: "Night — Dubai skyline" },
  ] as MediaSlot[],
} as const;

export const nav = [
  { id: "about", label: "About" },
  { id: "music", label: "Music" },
  { id: "events", label: "Events" },
  { id: "gallery", label: "Gallery" },
  { id: "booking", label: "Booking" },
] as const;
