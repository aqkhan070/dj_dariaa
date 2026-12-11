import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { readJson, writeJson } from "./cms/store";

/**
 * All posts from @dj.daria.dxb via the official Instagram API
 * (Instagram API with Instagram Login). Needs a long-lived access token from
 * her professional (Creator/Business) account — pasted in /admin → Settings,
 * or set as INSTAGRAM_ACCESS_TOKEN.
 */

export const IG_TAG = "instagram";
const API = "https://graph.instagram.com";

export type IgPost = {
  id: string;
  type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  image: string;
  video?: string;
  caption: string;
  permalink: string;
  timestamp: string;
};

export type IgAuth = { token: string; username?: string; savedAt: string; refreshedAt?: string; expiresAt?: string };

type Raw = {
  id: string;
  media_type: IgPost["type"];
  media_url?: string;
  thumbnail_url?: string;
  caption?: string;
  permalink: string;
  timestamp: string;
  children?: { data: { media_type: string; media_url?: string; thumbnail_url?: string }[] };
};

export const readIgAuth = () => readJson<IgAuth | null>("instagram.json", null);

async function token() {
  return process.env.INSTAGRAM_ACCESS_TOKEN || (await readIgAuth())?.token || "";
}

/** Cached for an hour; Instagram media URLs expire, so this keeps them fresh. */
export async function getInstagramPosts(): Promise<IgPost[]> {
  "use cache";
  cacheTag(IG_TAG);
  cacheLife("hours");

  const t = await token();
  if (!t) return [];
  const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}";
  let url: string | undefined = `${API}/me/media?fields=${encodeURIComponent(fields)}&limit=50&access_token=${t}`;
  const out: IgPost[] = [];
  try {
    for (let page = 0; url && page < 12; page++) {
      const res: Response = await fetch(url, { cache: "no-store" });
      if (!res.ok) break;
      const json = (await res.json()) as { data?: Raw[]; paging?: { next?: string } };
      for (const r of json.data ?? []) {
        const first = r.children?.data?.[0];
        const isVideo = r.media_type === "VIDEO";
        const image = isVideo
          ? r.thumbnail_url
          : r.media_type === "CAROUSEL_ALBUM"
            ? (first?.media_type === "VIDEO" ? first.thumbnail_url : first?.media_url) ?? r.media_url
            : r.media_url;
        if (!image) continue;
        out.push({
          id: r.id,
          type: r.media_type,
          image,
          video: isVideo ? r.media_url : undefined,
          caption: (r.caption ?? "").trim(),
          permalink: r.permalink,
          timestamp: r.timestamp,
        });
      }
      url = json.paging?.next;
    }
  } catch {
    /* network / token problem — show what we have */
  }
  return out;
}

/** Validate a token and return the account it belongs to. */
export async function checkIgToken(t: string) {
  const res = await fetch(`${API}/me?fields=user_id,username,media_count&access_token=${encodeURIComponent(t)}`, {
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.username) {
    throw new Error(json?.error?.message ?? "Instagram rejected this token.");
  }
  return { username: json.username as string, mediaCount: (json.media_count as number) ?? 0 };
}

/** Long-lived tokens last 60 days; refresh weekly (called when the admin opens). */
export async function refreshIgTokenIfDue() {
  const auth = await readIgAuth();
  if (!auth?.token) return;
  const last = new Date(auth.refreshedAt ?? auth.savedAt).getTime();
  if (Date.now() - last < 7 * 24 * 3600 * 1000) return;
  try {
    const res = await fetch(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${auth.token}`, {
      cache: "no-store",
    });
    const json = await res.json();
    if (!res.ok || !json.access_token) return;
    await writeJson("instagram.json", {
      ...auth,
      token: json.access_token,
      refreshedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + (json.expires_in ?? 5184000) * 1000).toISOString(),
    } satisfies IgAuth);
  } catch {
    /* try again next time */
  }
}
