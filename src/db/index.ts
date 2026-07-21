import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export { schema };
export type Database = NodePgDatabase<typeof schema>;

/**
 * The database client is created LAZILY.
 *
 * Importing this module never opens a connection and never throws — the pool
 * is only constructed the first time a query actually runs. This keeps
 * `next build` (which evaluates the module graph) from failing when
 * `DATABASE_URL` is not present at build time or the database is unreachable.
 *
 * The connection works against both a local PostgreSQL instance and a hosted
 * Neon PostgreSQL instance (detected via the connection string), enabling SSL
 * automatically for non-local hosts.
 */

const globalForDb = globalThis as unknown as {
  __thumbnailStudioDb?: Database;
  __thumbnailStudioPool?: Pool;
};

let cached: Database | null = null;

function getConnection(): Database {
  if (cached) return cached;
  if (globalForDb.__thumbnailStudioDb) {
    cached = globalForDb.__thumbnailStudioDb;
    return cached;
  }

  const url = process.env.DATABASE_URL;
  if (!url) {
    // Thrown only at query time, never at import/build time.
    throw new Error("DATABASE_URL is not configured. Set it in your environment (Neon connection string).");
  }

  const isLocal = url.includes("127.0.0.1") || url.includes("localhost");
  const pool = new Pool({
    connectionString: url,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 8000,
    // Neon (and other managed Postgres providers) require TLS. Local dev does not.
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  cached = drizzle(pool, { schema });

  // Reuse the connection across hot reloads in development.
  if (process.env.NODE_ENV !== "production") {
    globalForDb.__thumbnailStudioDb = cached;
    globalForDb.__thumbnailStudioPool = pool;
  }

  return cached;
}

/**
 * `db` behaves exactly like a Drizzle instance but defers connection creation
 * until the first property access (i.e. the first query at runtime).
 */
export const db: Database = new Proxy({} as Database, {
  get(_target, property) {
    const client = getConnection();
    const value = (client as unknown as Record<PropertyKey, unknown>)[property];
    return typeof value === "function"
      ? (value as (...args: never[]) => unknown).bind(client)
      : value;
  },
});
