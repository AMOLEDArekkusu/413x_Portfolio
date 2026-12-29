import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { TAB_IDS, TAB_PATHS, tabFromPath } from "@/lib/routes";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { getPublicContent } from "@/lib/store";

type Props = { params: Promise<{ section: string }> };

// Every section is prerendered; any other slug is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => TAB_IDS.map((id) => ({ section: TAB_PATHS[id].slice(1) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tab = tabFromPath(`/${(await params).section}`);
  return tab ? pageMetadata(await getPublicContent(), tab) : {};
}

export default async function SectionPage({ params }: Props) {
  const tab = tabFromPath(`/${(await params).section}`);
  if (!tab) notFound();
  return <JsonLd data={pageJsonLd(await getPublicContent(), tab)} />;
}
