import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdmin } from "@/lib/auth";
import { FILE_MAX_BYTES, UPLOAD_TYPES } from "@/lib/files";

// Token endpoint for browser-to-Blob uploads. The file itself never passes
// through this function, so Vercel's 4.5 MB request-body limit doesn't apply.
//
// Two kinds of request arrive here:
//  - "generate client token" from the admin's browser → must be signed in;
//  - "upload completed" from Vercel's servers (no cookie) → handleUpload
//    verifies its signature itself, so the admin check lives only in
//    onBeforeGenerateToken.
export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json(
      { error: "Vercel Blob isn't connected (BLOB_READ_WRITE_TOKEN is missing)." },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as HandleUploadBody | null;
  if (!body) return Response.json({ error: "Bad request." }, { status: 400 });

  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => {
        if (!(await isAdmin())) throw new Error("Your session expired — sign in again.");
        return {
          allowedContentTypes: UPLOAD_TYPES,
          maximumSizeInBytes: FILE_MAX_BYTES,
          addRandomSuffix: true,
        };
      },
      // The URL is saved with the rest of the content when you press Save,
      // so nothing needs to happen here.
      onUploadCompleted: async () => {},
    });
    return Response.json(json);
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Upload failed." }, { status: 400 });
  }
}
