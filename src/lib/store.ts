import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { Redis } from "@upstash/redis";
import { ContentSchema, type Content } from "./schema";
import { seedContent } from "./seed";
import { slugify } from "./utils";

/**
 * Storage strategy (picked automatically):
 *  1. Upstash Redis  — when KV_REST_API_URL/TOKEN or UPSTASH_REDIS_REST_URL/TOKEN are set (production on Vercel).
 *  2. Local JSON file — data/content.json (local development, zero setup).
 *  3. Built-in demo content — when nothing has been saved yet.
 */

const REDIS_KEY = "portfolio:content:v1";
const LOCAL_FILE = path.join(process.cwd(), "data", "content.json");

let redisClient: Redis | null | undefined;

function getRedis(): Redis | null {
  if (redisClient !== undefined) return redisClient;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  redisClient = url && token ? new Redis({ url, token }) : null;
  return redisClient;
}

export type StorageMode = "redis" | "local" | "readonly";

export function getStorageMode(): StorageMode {
  if (getRedis()) return "redis";
  // Vercel's filesystem is read-only, so saving needs a database there.
  if (process.env.VERCEL) return "readonly";
  return "local";
}

/** Parses unknown data into valid content, filling defaults for anything missing. */
export function normalizeContent(input: unknown): Content {
  const parsed = ContentSchema.parse(input);
  // Guarantee unique, URL-safe project slugs.
  const seen = new Set<string>();
  parsed.projects = parsed.projects.map((p) => {
    const base = slugify(p.slug || p.title) || "project";
    let slug = base;
    let n = 2;
    while (seen.has(slug)) slug = `${base}-${n++}`;
    seen.add(slug);
    return { ...p, slug };
  });
  parsed.profile.roles = parsed.profile.roles.filter(Boolean);
  return parsed;
}

async function readLocalFile(): Promise<unknown | null> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Reads the latest content straight from storage (uncached). */
export async function readContent(): Promise<Content> {
  let data: unknown | null = null;
  const redis = getRedis();
  if (redis) {
    try {
      data = await redis.get(REDIS_KEY);
    } catch (err) {
      console.error("[store] Redis read failed, falling back:", err);
    }
  }
  if (!data) data = await readLocalFile();
  if (!data) return seedContent;

  const result = ContentSchema.safeParse(data);
  if (!result.success) {
    console.error("[store] Stored content is invalid, using demo content:", result.error.issues.slice(0, 3));
    return seedContent;
  }
  return result.data;
}

const memoryHits = new Map<string, { count: number; resetAt: number }>();

/**
 * Fixed-window rate limiter. Uses Redis when connected (shared across serverless
 * instances), otherwise an in-memory map. Returns true when the limit is exceeded.
 */
export async function isRateLimited(key: string, limit: number, windowSeconds: number) {
  const redis = getRedis();
  if (redis) {
    try {
      const k = `portfolio:rl:${key}`;
      const count = await redis.incr(k);
      if (count === 1) await redis.expire(k, windowSeconds);
      return count > limit;
    } catch (err) {
      console.error("[store] rate limit check failed:", err);
    }
  }
  const now = Date.now();
  const entry = memoryHits.get(key);
  if (!entry || entry.resetAt < now) {
    if (memoryHits.size > 5000) memoryHits.clear();
    memoryHits.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return false;
  }
  entry.count++;
  return entry.count > limit;
}

export async function writeContent(input: unknown): Promise<Content> {
  const content = normalizeContent(input);
  content.updatedAt = new Date().toISOString();

  const mode = getStorageMode();
  if (mode === "redis") {
    await getRedis()!.set(REDIS_KEY, content);
  } else if (mode === "local") {
    await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
    await fs.writeFile(LOCAL_FILE, JSON.stringify(content, null, 2) + "\n", "utf8");
  } else {
    throw new Error(
      "No database connected. In your Vercel project open Storage → connect an Upstash Redis (free) database, then redeploy.",
    );
  }
  return content;
}
