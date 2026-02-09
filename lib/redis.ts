import { Redis } from "@upstash/redis";

function getRedis(): Redis {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error("Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN");
  }
  return new Redis({ url, token });
}

const KEY_PREFIX = "fn:";
const KEY_CREDITS = (hash: string) => `${KEY_PREFIX}credits:${hash}`;
const KEY_SESSION = (sessionId: string) => `${KEY_PREFIX}session:${sessionId}`;
const TTL_SESSION_SEC = 60 * 60; // 1 hour to claim key

export interface KeyRecord {
  credits: number;
  email: string;
  createdAt: number;
}

export async function getKeyRecord(keyHash: string): Promise<KeyRecord | null> {
  const redis = getRedis();
  const raw = await redis.get<string>(KEY_CREDITS(keyHash));
  if (!raw) return null;
  return typeof raw === "string" ? (JSON.parse(raw) as KeyRecord) : (raw as KeyRecord);
}

export async function consumeCredit(keyHash: string): Promise<{ ok: boolean; remaining: number }> {
  const redis = getRedis();
  const key = KEY_CREDITS(keyHash);
  const raw = await redis.get<string>(key);
  if (!raw) return { ok: false, remaining: 0 };
  const record: KeyRecord =
    typeof raw === "string" ? (JSON.parse(raw) as KeyRecord) : (raw as KeyRecord);
  if (record.credits < 1) return { ok: false, remaining: 0 };
  record.credits -= 1;
  await redis.set(key, JSON.stringify(record));
  return { ok: true, remaining: record.credits };
}

export async function createKeyAndCredits(
  keyHash: string,
  credits: number,
  email: string
): Promise<void> {
  const redis = getRedis();
  const record: KeyRecord = { credits, email, createdAt: Date.now() };
  await redis.set(KEY_CREDITS(keyHash), JSON.stringify(record));
}

export async function addCreditsToKey(keyHash: string, addCredits: number): Promise<number> {
  const redis = getRedis();
  const key = KEY_CREDITS(keyHash);
  const raw = await redis.get<string>(key);
  const record: KeyRecord = raw
    ? typeof raw === "string"
      ? (JSON.parse(raw) as KeyRecord)
      : (raw as KeyRecord)
    : { credits: 0, email: "", createdAt: Date.now() };
  record.credits += addCredits;
  await redis.set(key, JSON.stringify(record));
  return record.credits;
}

export async function setSessionApiKey(sessionId: string, apiKey: string): Promise<void> {
  const redis = getRedis();
  await redis.set(KEY_SESSION(sessionId), apiKey, { ex: TTL_SESSION_SEC });
}

export async function getSessionApiKey(sessionId: string): Promise<string | null> {
  const redis = getRedis();
  return await redis.get<string>(KEY_SESSION(sessionId));
}

export function hashApiKey(apiKey: string): string {
  const { createHash } = require("crypto");
  return createHash("sha256").update(apiKey.trim()).digest("hex");
}
