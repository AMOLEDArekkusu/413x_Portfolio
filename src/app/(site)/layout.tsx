import { VercelTracking } from "@/components/VercelTracking";
import { PortfolioApp } from "@/components/shell/PortfolioApp";
import { ContentProvider } from "@/content/ContentProvider";
import { getPublicContent } from "@/lib/store";

// Shared by every public page, so the desktop stays mounted while the URL changes.
// The app shell picks its section from the pathname; pages add metadata + JSON-LD.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <ContentProvider content={await getPublicContent()}>
      <PortfolioApp />
      {children}
      <VercelTracking />
    </ContentProvider>
  );
}
