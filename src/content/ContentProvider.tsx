"use client";

import { createContext, useContext } from "react";
import type { PublicContent } from "./public";

const ContentContext = createContext<PublicContent | null>(null);

export function ContentProvider({
  content,
  children,
}: {
  content: PublicContent;
  children: React.ReactNode;
}) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

/** Portfolio content loaded on the server (from Redis) for this request. */
export function useContent(): PublicContent {
  const content = useContext(ContentContext);
  if (!content) throw new Error("useContent must be used inside <ContentProvider>.");
  return content;
}
