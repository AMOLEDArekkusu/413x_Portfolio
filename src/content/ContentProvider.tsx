"use client";

import { createContext, useContext } from "react";
import type { PortfolioContent } from "./types";

const ContentContext = createContext<PortfolioContent | null>(null);

export function ContentProvider({
  content,
  children,
}: {
  content: PortfolioContent;
  children: React.ReactNode;
}) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

/** Portfolio content loaded on the server (from Redis) for this request. */
export function useContent(): PortfolioContent {
  const content = useContext(ContentContext);
  if (!content) throw new Error("useContent must be used inside <ContentProvider>.");
  return content;
}
