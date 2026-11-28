import { isAdmin } from "@/lib/auth";
import { MEDIA_MAX_BYTES, MEDIA_TYPES, isStoreConfigured, putMedia } from "@/lib/store";

export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!isStoreConfigured()) return Response.json({ error: "Redis is not configured." }, { status: 503 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file uploaded." }, { status: 400 });
  if (!MEDIA_TYPES.includes(file.type)) {
    return Response.json({ error: "Use a JPG, PNG, WebP, GIF or AVIF image." }, { status: 415 });
  }
  if (file.size > MEDIA_MAX_BYTES) {
    return Response.json({ error: "Image must be 3 MB or smaller." }, { status: 413 });
  }

  try {
    const id = await putMedia(file.type, await file.arrayBuffer());
    return Response.json({ url: `/media/${id}` });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Upload failed." }, { status: 500 });
  }
}
