"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import type { TabId } from "@/components/shell/tabs";
import { TAB_PATHS } from "@/lib/routes";

/**
 * Real, crawlable link to a section. Opening the app from the home screen adds
 * one history entry; moving between sections replaces it, so the browser/Android
 * back button returns home instead of stepping through every tab visited.
 */
export function TabLink({ tab, ...props }: { tab: TabId } & Omit<ComponentProps<typeof Link>, "href">) {
  const pathname = usePathname();
  return <Link href={TAB_PATHS[tab]} replace={pathname !== "/"} scroll={false} {...props} />;
}
