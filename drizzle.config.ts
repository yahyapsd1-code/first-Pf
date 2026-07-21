import "dotenv/config";
import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit configuration.
 *
 * Reads the connection string exclusively from `process.env.DATABASE_URL`
 * (loaded from `.env` locally, injected by Vercel in production) so there are
 * no hard-coded hosts or credentials. Works against any PostgreSQL provider,
 * including Neon.
 */
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
});
