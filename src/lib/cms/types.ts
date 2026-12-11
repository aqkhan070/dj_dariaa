/** Content added from the /admin panel (stored as JSON files, no database). */

export type ItemKind = "post" | "event" | "image" | "song";
export type MediaType = "image" | "video" | "audio";

export type CmsItem = {
  id: string;
  kind: ItemKind;
  title: string;
  subtitle?: string;
  description?: string;
  /** Cover / thumbnail image URL. */
  thumbnail?: string;
  /** Main media file (image, video or audio). */
  media?: { url: string; type: MediaType };
  /** Instagram post, SoundCloud / Mixcloud / YouTube link, ticket link… */
  link?: string;
  /** Events: YYYY-MM-DD */
  date?: string;
  venue?: string;
  city?: string;
  createdAt: string;
};

export type Settings = {
  /** Booking inquiries are also emailed here when set. */
  bookingEmail: string;
  /** International format, e.g. +971569112828 */
  whatsapp: string;
};

/** `hidden`: keys of built-in site content (Instagram links, bundled photos) switched off from admin. */
export type CmsData = { items: CmsItem[]; settings: Settings; hidden: string[] };

export type BookingStatus = "new" | "confirmed" | "declined" | "done";

export type Booking = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  date: string;
  location: string;
  message: string;
  status: BookingStatus;
  source: "website" | "admin";
  createdAt: string;
};

export const defaultSettings: Settings = {
  bookingEmail: "",
  whatsapp: "+971569112828",
};
