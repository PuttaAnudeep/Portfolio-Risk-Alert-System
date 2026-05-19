import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema/index";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Highly optimized connection pool tailored for Neon Serverless Free Tier on local Windows
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Prevents certificate verification loops on local Windows machines
  },
  max: 3, // Limit active concurrent sockets to prevent overloading Neon free-tier limits
  idleTimeoutMillis: 30000, // Keep connections warm for 30 seconds to reuse them across market ticks
  connectionTimeoutMillis: 30000, // Allow up to 30 seconds for connections to acquire/wake up
});

export const db = drizzle(pool, { schema });
