import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { get, put } from "@vercel/blob";

/**
 * File storage, no database.
 *
 * - Locally (or any server with a writable disk): JSON files in /data and
 *   uploads in /data/uploads (served at /uploads/<file>).
 * - On Vercel the disk is read-only, so when BLOB_READ_WRITE_TOKEN is set
 *   (Vercel → Storage → Blob → connect to project) the same JSON files and
 *   uploads are kept in Vercel Blob file storage instead.
 */
export const blobEnabled = () => !!process.env.BLOB_READ_WRITE_TOKEN;

const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

/** Unguessable folder so the JSON files can't be fetched by URL. */
const blobDir = () =>
  "cms-" +
  createHash("sha256")
    .update(process.env.BLOB_READ_WRITE_TOKEN ?? "")
    .digest("hex")
    .slice(0, 24);

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    if (blobEnabled()) {
      const res = await get(`${blobDir()}/${name}`, { access: "public", useCache: false });
      if (res?.statusCode === 200 && res.stream) {
        return JSON.parse(await new Response(res.stream).text()) as T;
      }
      // First run on Blob: fall back to the file shipped with the repo.
    }
    const raw = await fs.readFile(path.join(DATA_DIR, name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJson(name: string, data: unknown) {
  const body = JSON.stringify(data, null, 2);
  if (blobEnabled()) {
    await put(`${blobDir()}/${name}`, body, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    return;
  }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(path.join(DATA_DIR, name), body + "\n", "utf8");
  } catch {
    throw new Error(
      "Storage is read-only here. On Vercel, connect a Blob store to the project (Storage → Blob) and redeploy.",
    );
  }
}

const safeName = (n: string) =>
  n.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "").slice(-60) || "file";

/** Local-disk upload (Blob uploads go straight from the browser). */
export async function saveLocalUpload(file: File) {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID().slice(0, 8)}-${safeName(file.name)}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
