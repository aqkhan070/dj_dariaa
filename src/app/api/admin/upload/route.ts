import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdmin } from "@/lib/auth";
import { saveLocalUpload, blobEnabled } from "@/lib/cms/store";

const TYPES = ["image/", "video/", "audio/"];
const MAX = 200 * 1024 * 1024; // 200 MB

/** GET → which upload mode the admin UI should use. */
export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: "unauthorized" }, { status: 401 });
  return Response.json({ mode: blobEnabled() ? "blob" : "local" });
}

export async function POST(request: Request) {
  // Local disk: multipart form upload.
  if ((request.headers.get("content-type") ?? "").startsWith("multipart/form-data")) {
    if (!(await isAdmin())) return Response.json({ error: "unauthorized" }, { status: 401 });
    if (blobEnabled()) return Response.json({ error: "Use blob upload." }, { status: 400 });
    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || !TYPES.some((t) => file.type.startsWith(t))) {
      return Response.json({ error: "Upload an image, video or audio file." }, { status: 400 });
    }
    if (file.size > MAX) return Response.json({ error: "File is larger than 200 MB." }, { status: 400 });
    try {
      return Response.json({ url: await saveLocalUpload(file) });
    } catch {
      return Response.json(
        { error: "Storage is read-only here. On Vercel, connect a Blob store (Storage → Blob) and redeploy." },
        { status: 500 },
      );
    }
  }

  // Vercel Blob: browser uploads directly; this route only issues the token.
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        if (!(await isAdmin())) throw new Error("Not signed in.");
        return {
          allowedContentTypes: ["image/*", "video/*", "audio/*"],
          maximumSizeInBytes: MAX,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {},
    });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Upload failed." }, { status: 400 });
  }
}
