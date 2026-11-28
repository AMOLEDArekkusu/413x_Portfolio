import { PortfolioApp } from "@/components/shell/PortfolioApp";
import { ContentProvider } from "@/content/ContentProvider";
import { getContent } from "@/lib/store";

export default async function Home() {
  const content = await getContent();
  return (
    <ContentProvider content={content}>
      <PortfolioApp />
    </ContentProvider>
  );
}
