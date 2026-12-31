import "server-only";

/**
 * Centralized environment validation for server-side infrastructure.
 * Never logs or exposes raw connection values.
 */

export type DatabaseEnvironment = {
  databaseUrl: string;
};

function readDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL;
  if (typeof raw !== "string" || raw.trim().length === 0) {
    throw new Error("DATABASE_URL is required and must be a non-empty string.");
  }

  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("DATABASE_URL is not a valid URL.");
  }

  const protocol = parsed.protocol.toLowerCase();
  if (protocol !== "mysql:" && protocol !== "mariadb:") {
    throw new Error("DATABASE_URL must use the mysql or mariadb protocol.");
  }

  if (!parsed.hostname) {
    throw new Error("DATABASE_URL must include a database host.");
  }

  if (!parsed.pathname || parsed.pathname === "/") {
    throw new Error("DATABASE_URL must include a database name.");
  }

  return trimmed;
}

export function getDatabaseEnvironment(): DatabaseEnvironment {
  return {
    databaseUrl: readDatabaseUrl(),
  };
}
