import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { getPublicContent } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata(await getPublicContent(), "home");
}

export default async function Home() {
  return <JsonLd data={pageJsonLd(await getPublicContent(), "home")} />;
}
