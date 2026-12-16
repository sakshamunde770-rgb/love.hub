import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type AppDb = ReturnType<typeof drizzlePg<typeof schema>>;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaNextJsPostgresqlDb?: AppDb;
};

function isCloudflareWorkersRuntime(): boolean {
  return (
    typeof navigator !== "undefined" &&
    navigator.userAgent === "Cloudflare-Workers"
  );
}

function readDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is required. Set it in .env (local) or as a Cloudflare Worker secret."
    );
  }
  return url;
}

function isNeonHttpCompatible(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname.endsWith(".neon.tech") ||
      parsed.hostname.endsWith(".aws.neon.tech")
    );
  } catch {
    return url.includes("neon.tech");
  }
}

/**
 * Returns a Drizzle DB client compatible with both:
 * 1. Neon PostgreSQL on Cloudflare Workers (stateless HTTPS via @neondatabase/serverless)
 * 2. Local / standard TCP PostgreSQL via node-postgres (with per-request safety on Workers)
 */
export function getDb(): AppDb {
  const databaseUrl = readDatabaseUrl();

  // On Neon (recommended for Cloudflare Workers), use stateless HTTP fetch driver
  // so no TCP socket or WebSocket is ever shared across Worker requests.
  if (isNeonHttpCompatible(databaseUrl)) {
    const sql = neon(databaseUrl);
    return drizzleNeon({ client: sql, schema }) as unknown as AppDb;
  }

  // On Cloudflare Workers with non-Neon TCP Postgres / Hyperdrive, avoid caching
  // a long-lived pool across requests ("Cannot perform I/O on behalf of a different request").
  if (isCloudflareWorkersRuntime()) {
    const requestPool = new Pool({
      connectionString: databaseUrl,
      maxUses: 1,
    });
    return drizzlePg({ client: requestPool, schema });
  }

  // Standard Node.js / local development server: reuse a single Pool instance.
  if (!globalForDb.__arenaNextJsPostgresqlDb) {
    const nodePool =
      globalForDb.__arenaNextJsPostgresqlPool ??
      new Pool({
        connectionString: databaseUrl,
      });
    globalForDb.__arenaNextJsPostgresqlPool = nodePool;
    globalForDb.__arenaNextJsPostgresqlDb = drizzlePg({
      client: nodePool,
      schema,
    });
  }

  return globalForDb.__arenaNextJsPostgresqlDb;
}

/**
 * Lazily resolved proxy so importing `db` at module scope never reads secrets
 * during build time and always resolves the active runtime/request DB driver.
 */
export const db: AppDb = new Proxy({} as AppDb, {
  get(_target, prop, receiver) {
    const activeDb = getDb();
    const value = Reflect.get(activeDb as object, prop, receiver);
    return typeof value === "function" ? value.bind(activeDb) : value;
  },
});

export const pool: Pool | null =
  !isCloudflareWorkersRuntime() && process.env.DATABASE_URL
    ? globalForDb.__arenaNextJsPostgresqlPool ??
      (isNeonHttpCompatible(process.env.DATABASE_URL)
        ? null
        : (globalForDb.__arenaNextJsPostgresqlPool = new Pool({
            connectionString: process.env.DATABASE_URL,
          })))
    : null;
