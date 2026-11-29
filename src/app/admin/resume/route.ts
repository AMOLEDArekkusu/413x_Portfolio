import { isAdmin } from "@/lib/auth";
import { getContentForEditing } from "@/lib/store";
import { defaultContent } from "@/content/defaults";
import { normalizeContent, type PortfolioContent } from "@/content/types";
import { buildResumePdf, resumeFileName } from "@/lib/resume";

export const dynamic = "force-dynamic";

async function respond(content: PortfolioContent, download: boolean) {
  const pdf = await buildResumePdf(content);
  const file = resumeFileName(content);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${file}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Resume from the saved content. `?download=1` forces a download. */
export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const download = new URL(req.url).searchParams.has("download");
  return respond(await getContentForEditing(), download);
}

/** Resume from the editor's current (possibly unsaved) draft. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body) return new Response("Invalid JSON", { status: 400 });
  const inline = new URL(req.url).searchParams.has("inline");
  return respond(normalizeContent(body, defaultContent), !inline);
}
