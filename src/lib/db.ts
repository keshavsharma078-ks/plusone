import { Pool } from "pg";

// Reuse one pool across hot reloads in development.
const g = globalThis as unknown as { pgPool?: Pool };
export const pool = g.pgPool ?? new Pool({ connectionString: process.env.db/schema.sql });
if (process.env.NODE_ENV !== "production") g.pgPool = pool;
