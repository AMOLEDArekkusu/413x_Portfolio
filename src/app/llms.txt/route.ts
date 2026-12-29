import { llmsTxt } from "@/lib/seo";
import { getPublicContent } from "@/lib/store";

export const dynamic = "force-static";

export async function GET() {
  return new Response(llmsTxt(await getPublicContent()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
