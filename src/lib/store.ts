// Server-side persistence for portfolio content, backed by Upstash Redis via
// its REST API (plain fetch — no SDK dependency). Connect a Redis database to
// the Vercel project from the Storage tab / Marketplace (Upstash) and Vercel
// injects KV_REST_API_URL + KV_REST_API_TOKEN automatically.

import { unstable_cache } from "next/cache";
import { defaultContent } from "@/content/defaults";
import { toPublicContent, type PublicContent } from "@/content/public";
import { normalizeContent, type PortfolioContent } from "@/content/types";

export const CONTENT_TAG = "portfolio-content";

const CONTENT_KEY = "portfolio:content";
const HISTORY_KEY = "portfolio:history";
const SAVED_AT_KEY = "portfolio:savedAt";
const HISTORY_LIMIT = 20;
const MEDIA_PREFIX = "portfolio:media:";

function redisConfig() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}

export function isStoreConfigured() {
  return redisConfig() !== null;
}

type RedisArg = string | number;

async function redis<T = unknown>(command: RedisArg[]): Promise<T> {
  const cfg = redisConfig();
  if (!cfg) throw new Error("Redis is not configured (set KV_REST_API_URL and KV_REST_API_TOKEN).");
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const body = (await res.json().catch(() => null)) as { result?: T; error?: string } | null;
  if (!res.ok || !body || body.error) {
    throw new Error(`Redis ${String(command[0])} failed: ${body?.error ?? res.statusText}`);
  }
  return body.result as T;
}

async function redisPipeline(commands: RedisArg[][]): Promise<void> {
  const cfg = redisConfig();
  if (!cfg) throw new Error("Redis is not configured (set KV_REST_API_URL and KV_REST_API_TOKEN).");
  const res = await fetch(`${cfg.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  const body = (await res.json().catch(() => null)) as { error?: string }[] | null;
  const failed = Array.isArray(body) ? body.find((r) => r.error) : null;
  if (!res.ok || !Array.isArray(body) || failed) {
    throw new Error(`Redis pipeline failed: ${failed?.error ?? res.statusText}`);
  }
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

async function readRawContent(): Promise<string | null> {
  if (!isStoreConfigured()) return null;
  return redis<string | null>(["GET", CONTENT_KEY]);
}

function parseContent(raw: string | null): PortfolioContent {
  return raw ? normalizeContent(JSON.parse(raw), defaultContent) : defaultContent;
}

async function readContentUncached(): Promise<PortfolioContent> {
  return parseContent(await readRawContent());
}

// Cache the raw stored JSON, not the normalized object: the data cache outlives
// deploys, so a cached object would keep the old shape after PortfolioContent
// gains a field. Normalizing on every read keeps it in step with the code.
const readRawContentCached = unstable_cache(readRawContent, ["portfolio-content-raw-v2"], {
  tags: [CONTENT_TAG],
  revalidate: 3600,
});

/** Content for rendering. Cached; invalidated by saveContent's caller via updateTag. */
export async function getContent(): Promise<PortfolioContent> {
  try {
    return parseContent(await readRawContentCached());
  } catch (err) {
    // Never take the public site down because the store hiccupped.
    console.error("[store] falling back to seed content:", err);
    return defaultContent;
  }
}

/** Content safe to send to visitors. Public pages must use this, never getContent(). */
export async function getPublicContent(): Promise<PublicContent> {
  return toPublicContent(await getContent());
}

/** Fresh read for the admin editor — bypasses the cache and surfaces errors. */
export async function getContentForEditing(): Promise<PortfolioContent> {
  return readContentUncached();
}

/** When the live content was last saved (ISO string), or null if never saved / no store. */
export async function getLastSavedAt(): Promise<string | null> {
  if (!isStoreConfigured()) return null;
  return redis<string | null>(["GET", SAVED_AT_KEY]);
}

const readSavedAtCached = unstable_cache(getLastSavedAt, ["portfolio-saved-at"], {
  tags: [CONTENT_TAG],
  revalidate: 3600,
});

/** Cached getLastSavedAt() for the sitemap; null when unknown. */
export const getPublishedAt = () => readSavedAtCached().catch(() => null);

export async function saveContent(input: unknown): Promise<{ content: PortfolioContent; savedAt: string }> {
  const content = normalizeContent(input, defaultContent);
  const json = JSON.stringify(content);
  const savedAt = new Date().toISOString();
  const [previous, previousSavedAt] = await redis<[string | null, string | null]>([
    "MGET",
    CONTENT_KEY,
    SAVED_AT_KEY,
  ]);
  const commands: RedisArg[][] = [
    ["SET", CONTENT_KEY, json],
    ["SET", SAVED_AT_KEY, savedAt],
  ];
  if (previous && previous !== json) {
    commands.push(
      // Label the old version with when it went live (falls back to now for pre-timestamp data).
      ["LPUSH", HISTORY_KEY, JSON.stringify({ savedAt: previousSavedAt ?? savedAt, content: previous })],
      ["LTRIM", HISTORY_KEY, 0, HISTORY_LIMIT - 1],
    );
  }
  await redisPipeline(commands);
  return { content, savedAt };
}

export type HistoryEntry = { savedAt: string; content: PortfolioContent };

export async function getHistory(): Promise<HistoryEntry[]> {
  if (!isStoreConfigured()) return [];
  const rows = await redis<string[]>(["LRANGE", HISTORY_KEY, 0, HISTORY_LIMIT - 1]);
  return rows.flatMap((row) => {
    try {
      const parsed = JSON.parse(row) as { savedAt: string; content: string };
      return [{ savedAt: parsed.savedAt, content: normalizeContent(JSON.parse(parsed.content), defaultContent) }];
    } catch {
      return [];
    }
  });
}

// ---------------------------------------------------------------------------
// Media (small images such as certificates), served by /media/[id]
// ---------------------------------------------------------------------------

export const MEDIA_MAX_BYTES = 3 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB.
export const MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

export async function putMedia(type: string, data: ArrayBuffer): Promise<string> {
  const id = crypto.randomUUID().replace(/-/g, "");
  const payload = JSON.stringify({ type, data: Buffer.from(data).toString("base64") });
  await redis(["SET", MEDIA_PREFIX + id, payload]);
  return id;
}

export async function getMedia(id: string): Promise<{ type: string; data: Buffer } | null> {
  if (!/^[a-f0-9]{32}$/.test(id) || !isStoreConfigured()) return null;
  const raw = await redis<string | null>(["GET", MEDIA_PREFIX + id]);
  if (!raw) return null;
  const parsed = JSON.parse(raw) as { type: string; data: string };
  return { type: parsed.type, data: Buffer.from(parsed.data, "base64") };
}

// ---------------------------------------------------------------------------
// Login rate limiting
// ---------------------------------------------------------------------------

const LOGIN_WINDOW_SECONDS = 15 * 60;
const LOGIN_MAX_ATTEMPTS = 10;

/** Returns false when this client has exhausted its login attempts. */
export async function allowLoginAttempt(clientId: string): Promise<boolean> {
  if (!isStoreConfigured()) return true;
  const key = `portfolio:login:${clientId}`;
  const count = await redis<number>(["INCR", key]);
  if (count === 1) await redis(["EXPIRE", key, LOGIN_WINDOW_SECONDS]);
  return count <= LOGIN_MAX_ATTEMPTS;
}

export async function resetLoginAttempts(clientId: string): Promise<void> {
  if (!isStoreConfigured()) return;
  await redis(["DEL", `portfolio:login:${clientId}`]);
}
