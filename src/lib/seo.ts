import { site, socials } from "@/content/site";
import type { CmsItem } from "./cms/types";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://dj-dariaa.eazisols.com").replace(/\/$/, "");

export const SEO_TITLE = "DJ Darya — Dubai DJ · Afro House, Techno & Open Format | Book DJ Darya";
export const SEO_DESCRIPTION =
  "DJ Darya (Darya Alizadeh) — international open-format DJ based in Dubai, UAE. Born and raised in the UAE, resident DJ at Miami Dubai. Afro House, Melodic House, Tech House, Techno Bounce. Mixes, live sets, events and bookings for clubs, luxury venues and private events.";

export const SEO_KEYWORDS = [
  "DJ Darya",
  "DJ Daria",
  "DJ Darya Dubai",
  "Darya Alizadeh",
  "dj.daria.dxb",
  "Dubai DJ",
  "female DJ Dubai",
  "best female DJ in Dubai",
  "UAE DJ",
  "international DJ Dubai",
  "open format DJ Dubai",
  "Afro House DJ Dubai",
  "Melodic House DJ",
  "Tech House DJ Dubai",
  "Techno DJ Dubai",
  "Techno Bounce",
  "Deep House DJ",
  "Indie Dance DJ",
  "resident DJ Miami Dubai",
  "book a DJ in Dubai",
  "DJ booking Dubai",
  "private event DJ Dubai",
  "luxury venue DJ Dubai",
  "club DJ Dubai",
  "corporate event DJ Dubai",
  "Kazakhstan DJ",
  "DJaneMag UAE",
  "GITEX Global DJ",
];

const abs = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u}`);

/** schema.org graph: WebSite + ProfilePage + Person (+ MusicEvent for admin events). */
export function jsonLd(items: CmsItem[], whatsapp: string) {
  const person = {
    "@type": "Person",
    "@id": `${SITE_URL}/#darya`,
    name: site.fullName,
    alternateName: ["DJ Darya", "DJ Daria", "DARYA", "dj.daria.dxb"],
    jobTitle: "DJ",
    description: SEO_DESCRIPTION,
    url: SITE_URL,
    image: [abs("/media/daria-portrait.jpg"), abs("/media/daria-djanemag.jpg"), abs("/media/daria-live.jpg")],
    homeLocation: { "@type": "Place", name: "Dubai, United Arab Emirates" },
    address: { "@type": "PostalAddress", addressLocality: "Dubai", addressCountry: "AE" },
    knowsAbout: site.music.genres,
    sameAs: socials.map((s) => s.url),
    ...(whatsapp ? { telephone: whatsapp } : {}),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "booking",
      url: `${SITE_URL}/#booking`,
      ...(whatsapp ? { telephone: whatsapp } : {}),
      areaServed: ["AE", "Worldwide"],
    },
  };

  const events = items
    .filter((i) => i.kind === "event" && i.date)
    .map((e) => ({
      "@type": "MusicEvent",
      name: e.title,
      startDate: e.date,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: e.venue || e.city || "Dubai",
        address: { "@type": "PostalAddress", addressLocality: e.city || "Dubai" },
      },
      performer: { "@id": `${SITE_URL}/#darya` },
      ...(e.thumbnail ? { image: abs(e.thumbnail) } : {}),
      ...(e.description ? { description: e.description } : {}),
      ...(e.link ? { url: e.link } : {}),
    }));

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "DJ Darya",
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#darya` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: SITE_URL,
        name: SEO_TITLE,
        mainEntity: { "@id": `${SITE_URL}/#darya` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      person,
      {
        "@type": "MusicRecording",
        name: site.music.featured.title,
        url: site.music.featured.url,
        byArtist: { "@id": `${SITE_URL}/#darya` },
        genre: "Afro House",
      },
      ...site.music.mixes.map((m) => ({
        "@type": "MusicRecording",
        name: m.title,
        url: `https://www.mixcloud.com${m.key}`,
        byArtist: { "@id": `${SITE_URL}/#darya` },
      })),
      ...events,
    ],
  };
  return JSON.stringify(graph).replace(/</g, "\\u003c");
}
