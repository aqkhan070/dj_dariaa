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
    "https://www.instagram.com/p/Der1txXtGjZ/",
    "https://www.instagram.com/p/DYaAHuptVbO/",
    "https://www.instagram.com/p/DXZremWjcUI/",
    "https://www.instagram.com/p/DUm5DoIk0l4/",
    "https://www.instagram.com/p/DgvUCpPgBdR/",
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
    "https://www.instagram.com/p/DfSPuFZt1QA/",
    "https://www.instagram.com/p/DfSkUDPtFbo/",
    "https://www.instagram.com/p/DfGNTi1t4iO/",
    "https://www.instagram.com/p/De-K0ixtZRv/",
    "https://www.instagram.com/p/DfGSTl8sZbg/",
    "https://www.instagram.com/p/DevriEhNJpx/",
    "https://www.instagram.com/p/DfABYEwNy8d/",
    "https://www.instagram.com/p/De2KyJXRoq0/",
    "https://www.instagram.com/p/DelAdc0ITVA/",
    "https://www.instagram.com/p/DeZLYxFDZ4z/",
    "https://www.instagram.com/p/Dejt1UhqsxT/",
    "https://www.instagram.com/p/Def69ROsLik/",
    "https://www.instagram.com/p/DeZvllwRK8a/",
    "https://www.instagram.com/p/DeeHpVPO96o/",
    "https://www.instagram.com/p/DecSUn1t7S2/",
    "https://www.instagram.com/p/Deaxp54s3Vg/",
    "https://www.instagram.com/p/DeISbj9NiAS/",
    "https://www.instagram.com/p/DeIN4PrNYmG/",
    "https://www.instagram.com/p/DcTNeWft0_E/",
    "https://www.instagram.com/p/DdKSUNvMx8g/",
    "https://www.instagram.com/p/Dc0Wt6Ctyn6/",
    "https://www.instagram.com/p/DbsVIrlDRsr/",
    "https://www.instagram.com/p/DdGf0tujWZv/",
    "https://www.instagram.com/p/Db9NTs9NCGR/",
    "https://www.instagram.com/p/Dcwm1leDcwV/",
    "https://www.instagram.com/p/DbnU7M_MlD0/",
    "https://www.instagram.com/p/DbiMxEQjaIe/",
    "https://www.instagram.com/p/DbiWJXGjelr/",
    "https://www.instagram.com/p/Dbh_TebDan_/",
    "https://www.instagram.com/p/Dbh9RDUNK13/",
    "https://www.instagram.com/p/Dbj4ASpspIU/",
    "https://www.instagram.com/p/DbjLe-QDCqx/",
    "https://www.instagram.com/p/Dbi_XF7MO5e/",
    "https://www.instagram.com/p/Dbi7vfjMBDW/",
    "https://www.instagram.com/p/Da_rSqxDFAi/",
    "https://www.instagram.com/p/DatKLcdDbYO/",
    "https://www.instagram.com/p/DahXuUlMMZq/",
    "https://www.instagram.com/p/DagW0ctDVyn/",
    "https://www.instagram.com/p/DafATugMr8p/",
    "https://www.instagram.com/p/Dadp4BastnQ/",
    "https://www.instagram.com/p/DadjvYjh1vs/",
    "https://www.instagram.com/p/DaWhRK6s9dF/",
    "https://www.instagram.com/p/DaTI9PsjXce/",
    "https://www.instagram.com/p/DaQX5Nstn_x/",
    "https://www.instagram.com/p/DaFvle-DMhp/",
    "https://www.instagram.com/p/DZ_3-nNNtKJ/",
    "https://www.instagram.com/p/DZ4efx_sm4p/",
    "https://www.instagram.com/p/DZ06dHLDPY6/",
    "https://www.instagram.com/p/DZzbPMuMdv0/",
    "https://www.instagram.com/p/DZn3TcGDYdM/",
    "https://www.instagram.com/p/DZhS8zkMzYP/",
    "https://www.instagram.com/p/DZfNdTFDNcp/",
    "https://www.instagram.com/p/DZeOMiXMwkb/",
    "https://www.instagram.com/p/DZdBRk_NwbN/",
    "https://www.instagram.com/p/DZPhl3YNTVf/",
    "https://www.instagram.com/p/DZS1-QKBUox/",
    "https://www.instagram.com/p/DZK1lOAtlwh/",
    "https://www.instagram.com/p/C2ZNFEetki0/",
    "https://www.instagram.com/p/DYoVdQRN86F/",
    "https://www.instagram.com/p/DYr95jON9tw/",
    "https://www.instagram.com/p/DYh6TuitHoP/",
    "https://www.instagram.com/p/DYP84TCNfJC/",
    "https://www.instagram.com/p/DZBz1x0s7WF/",
    "https://www.instagram.com/p/DYCNvVCNXx-/",
    "https://www.instagram.com/p/DX-bv68MX0_/",
    "https://www.instagram.com/p/DYP4dR3NrkR/",
    "https://www.instagram.com/p/DX9pcGJtGRQ/",
    "https://www.instagram.com/p/DX8oDuWs0hq/",
    "https://www.instagram.com/p/DX7GK-NtV9T/",
    "https://www.instagram.com/p/DX48X_dNBfx/",
    "https://www.instagram.com/p/DXsEKr5DXTp/",
    "https://www.instagram.com/p/DXsB8C8jc5_/",
    "https://www.instagram.com/p/DXsASJ-jeKE/",
    "https://www.instagram.com/p/DXpYqbQjVFz/",
    "https://www.instagram.com/p/DXZvdW4jfY7/",
    "https://www.instagram.com/p/DXJqDG5jUlp/",
    "https://www.instagram.com/p/DXNqdHACLTq/",
    "https://www.instagram.com/p/DXH5mjKjeeY/",
    "https://www.instagram.com/p/DXFFO4YDQVO/",
    "https://www.instagram.com/p/DW_irJzjQc2/",
    "https://www.instagram.com/p/DXCzWCPDbR0/",
    "https://www.instagram.com/p/DWyY3ccjevJ/",
    "https://www.instagram.com/p/DW3q6w8DYLh/",
    "https://www.instagram.com/p/DWu7LyqCP8E/",
    "https://www.instagram.com/p/DWn-iPWjYbG/",
    "https://www.instagram.com/p/DWUtpJcjXHs/",
    "https://www.instagram.com/p/DWHCEEAjXJ1/",
    "https://www.instagram.com/p/DV8-ZJuDF1b/",
    "https://www.instagram.com/p/DVHLLOwDTVq/",
    "https://www.instagram.com/p/DU2flR5E9_d/",
    "https://www.instagram.com/p/DVDnSxck_zf/",
    "https://www.instagram.com/p/DUUMJ5IjDx3/",
    "https://www.instagram.com/p/DTzislMDflM/",
    "https://www.instagram.com/p/DT-KFIvE10I/",
    "https://www.instagram.com/p/DTlhFQSgKiZ/",
    "https://www.instagram.com/p/DTg3XcHk8YG/",
    "https://www.instagram.com/p/DTexTyIk2Pv/",
    "https://www.instagram.com/p/DTE-4CDDA1n/",
    "https://www.instagram.com/p/DSQ-8VQk-Kj/",
    "https://www.instagram.com/p/DRu1d7rk5Ci/",
    "https://www.instagram.com/p/DS_1duOE7Qe/",
    "https://www.instagram.com/p/DRekibKkuxz/",
    "https://www.instagram.com/p/DRJnCVODI-O/",
    "https://www.instagram.com/p/DRCgebGjGZw/",
    "https://www.instagram.com/p/DMHBF3cqOMN/",
    "https://www.instagram.com/p/DQs_wHyEsV6/",
    "https://www.instagram.com/p/DI69RY-hfnl/",
    "https://www.instagram.com/p/DKbv5SYz27C/",
    "https://www.instagram.com/p/DKbphSGzR2g/",
    "https://www.instagram.com/p/DIINknKTWBh/",
    "https://www.instagram.com/p/DHzxkWUzD4D/",
    "https://www.instagram.com/p/DHzscwTzQ8z/",
    "https://www.instagram.com/p/DKbh_qozI3l/",
    "https://www.instagram.com/p/DFTiiLOzxXC/",
    "https://www.instagram.com/p/DHnb06WzeI-/",
    "https://www.instagram.com/p/DE56kI8Ts3n/",
    "https://www.instagram.com/p/DEYVecqtTbW/",
    "https://www.instagram.com/p/C70bmXOvI_j/",
    "https://www.instagram.com/p/C70NpeZvPMD/",
    "https://www.instagram.com/p/C7RsK9iP_8D/",
    "https://www.instagram.com/p/C4lN13yPxq5/",
    "https://www.instagram.com/p/C31RGrDv1HG/",
    "https://www.instagram.com/p/C1iDUK7h2Ky/",
    "https://www.instagram.com/p/C14uDQZvnhc/",
    "https://www.instagram.com/p/C1SDChOvmsO/",
    "https://www.instagram.com/p/CzzYwPphCrO/",
    "https://www.instagram.com/p/CyRBvVivcEw/",
    "https://www.instagram.com/p/CwXKLsfAOaD/",
    "https://www.instagram.com/p/CuCXpLctRbP/",
    "https://www.instagram.com/p/CtnhSNIv6fC/",
    "https://www.instagram.com/p/Cs2jnbHPCZm/",
    "https://www.instagram.com/p/Cq2ITRIPs9h/",
    "https://www.instagram.com/p/CqOPU2Pqghm/",
    "https://www.instagram.com/p/Cp1fnicr0jd/",
    "https://www.instagram.com/p/Cp0hs9CB3GT/",
    "https://www.instagram.com/p/CpfZlhWPlLK/",
    "https://www.instagram.com/p/CpaPojnMl7R/",
    "https://www.instagram.com/p/Cn0_ZW_P7d8/",
    "https://www.instagram.com/p/CnZswbFKXrg/",
    "https://www.instagram.com/p/CnNbgS7qM3m/",
    "https://www.instagram.com/p/CnGPxmwqSzW/",
    "https://www.instagram.com/p/CmuYtAThaZQ/",
    "https://www.instagram.com/p/Cmrmi3fKkP5/",
    "https://www.instagram.com/p/Cmc0Dk8K6hf/",
    "https://www.instagram.com/p/Cl8lXENJzfT/",
    "https://www.instagram.com/p/ClbLOfPpUMw/",
    "https://www.instagram.com/p/ClM2sEONR0h/",
    "https://www.instagram.com/p/ClEb3ZkDdmj/",
    "https://www.instagram.com/p/ClBdysFJWM9/",
    "https://www.instagram.com/p/Ckiglh7J0-4/",
    "https://www.instagram.com/p/Ckd9zjMPk5R/",
    "https://www.instagram.com/p/CkN052Cp-bd/",
    "https://www.instagram.com/p/CjWLYETISAr/",
    "https://www.instagram.com/p/Ci2yP7dIpGz/",
    "https://www.instagram.com/p/ChxAq6nojn_/",
    "https://www.instagram.com/p/CgrAlcXIMYl/",
    "https://www.instagram.com/p/CfzFxVHojR9/",
    "https://www.instagram.com/p/CftCKZBlssm/",
    "https://www.instagram.com/p/CfWrvFmoVHj/",
    "https://www.instagram.com/p/CfRr7TiIkeI/",
    "https://www.instagram.com/p/CcWMsIoIEtF/",
    "https://www.instagram.com/p/CcT4b8oor8g/",
    "https://www.instagram.com/p/Cb8FwYfILkF/",
    "https://www.instagram.com/p/CbUJhT1ohxj/",
    "https://www.instagram.com/p/CaxyohxobWx/",
    "https://www.instagram.com/p/CZeY2-6onMz/",
    "https://www.instagram.com/p/CYfb8MKJ9pG/",
    "https://www.instagram.com/p/CV55YusvRr3/",
    "https://www.instagram.com/p/CUsMcfsoK0l/",
    "https://www.instagram.com/p/CUYIpj3oyPy/",
    "https://www.instagram.com/p/CT9ieEuIZKx/",
    "https://www.instagram.com/p/CTOvQxHI1PJ/",
    "https://www.instagram.com/p/CS4Ykr4oiia/",
    "https://www.instagram.com/p/CRm0oiFpyTr/",
    "https://www.instagram.com/p/CQyS5OLJOvr/",
    "https://www.instagram.com/p/CP_w9auJ6K_/",
    "https://www.instagram.com/p/CP1B29BplB0/",
    "https://www.instagram.com/p/COCJ3yvpEHt/",
    "https://www.instagram.com/p/CNqmWhrJ82w/",
    "https://www.instagram.com/p/CNSH8nnJrn3/",
    "https://www.instagram.com/p/CNHnRjyplzH/",
    "https://www.instagram.com/p/CMNRLP3pzLh/",
    "https://www.instagram.com/p/CLUQxQ3J57N/",
    "https://www.instagram.com/p/CKWXcpYJsJv/",
    "https://www.instagram.com/p/CJi4VQDp7ls/",
    "https://www.instagram.com/p/CJRuxaTp06_/",
    "https://www.instagram.com/p/CIXn5WBp9tn/",
    "https://www.instagram.com/p/CIPsDBSpm8a/",
    "https://www.instagram.com/p/CH6GkS_JtrO/",
    "https://www.instagram.com/p/CH5Pz4jJ7jj/",
    "https://www.instagram.com/p/CH46ehcJt44/",
    "https://www.instagram.com/p/CDQyzk4ph9Y/",
    "https://www.instagram.com/p/CCLcMJBp5zp/",
    "https://www.instagram.com/p/CArHDJ1pUoX/",
    "https://www.instagram.com/p/B_-JO5Vp9T-/",
    "https://www.instagram.com/p/B_qk9adpzAy/",
    "https://www.instagram.com/p/B_SXp_bpSqo/",
    "https://www.instagram.com/p/B6x7L-Npm36/",
    "https://www.instagram.com/p/B4zH4pQJ74J/",
    "https://www.instagram.com/p/B4FEXrnpQ9w/",
    "https://www.instagram.com/p/B3wYfjZJfBY/",
    "https://www.instagram.com/p/B3U6qlgpbv1/",
    "https://www.instagram.com/p/B13pvFupY4Y/",
    "https://www.instagram.com/p/B1qmN0XJAVA/",
    "https://www.instagram.com/p/B1JwcijpXgT/",
    "https://www.instagram.com/p/B1CVeJoJ1Cp/",
    "https://www.instagram.com/p/BzYQ0fIJDz3/",
    "https://www.instagram.com/p/Byn53MmJ_oC/",
    "https://www.instagram.com/p/BygVnkbpKwA/",
    "https://www.instagram.com/p/ByCfC7OpJ7x/",
    "https://www.instagram.com/p/Bvd1F9iJyIt/",
    "https://www.instagram.com/p/BtpgVWsn3eV/",
    "https://www.instagram.com/p/BsOnw8nHV8u/",
    "https://www.instagram.com/p/BrdYtH4nDUL/",
    "https://www.instagram.com/p/BpsUbzrlXQu/",
    "https://www.instagram.com/p/BoU1lC4BLVy/",
    "https://www.instagram.com/p/Bm8Jot0BJGj/",
    "https://www.instagram.com/p/Bl-JD4EHE72/",
    "https://www.instagram.com/p/BkrnYQCnl02/",
    "https://www.instagram.com/p/Bh9eRc4AIxi/",
    "https://www.instagram.com/p/BhtPz4Hn86A/",
    "https://www.instagram.com/p/BhKlDSWlSdU/",
    "https://www.instagram.com/p/Bf_KjjBFxRj/",
    "https://www.instagram.com/p/BdY0aMzlEO_/",
    "https://www.instagram.com/p/BbuNFKXF30S/",
    "https://www.instagram.com/p/Ba8OVU8lYbr/",
    "https://www.instagram.com/p/BYgeXOTlZ_a/",
    "https://www.instagram.com/p/BYVXWaQFDo0/",
    "https://www.instagram.com/p/BYMJQ4oAhWc/",
    "https://www.instagram.com/p/BWUupJIFIeG/",
    "https://www.instagram.com/p/BVeY-oilZqc/",
    "https://www.instagram.com/p/BUuMBTQFYf-/",
    "https://www.instagram.com/p/BUOb3gwFr8w/",
    "https://www.instagram.com/p/BUNIeF8lVUX/",
    "https://www.instagram.com/p/BSlTP_ylMwN/",
    "https://www.instagram.com/p/BQpPKvKjqc5/",
    "https://www.instagram.com/p/BP3LTRpjiQH/",
    "https://www.instagram.com/p/BPDq0u-j_-S/",
    "https://www.instagram.com/p/BOl681nj4Zj/",
    "https://www.instagram.com/p/BNpQ8LUDT-t/",
    "https://www.instagram.com/p/BNJgYfVjUl7/",
    "https://www.instagram.com/p/BJkPTSBgnNa/",
    "https://www.instagram.com/p/BIk9KuxgU9w/",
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
