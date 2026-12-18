import { query } from "@/lib/database";

export async function GET() {
  const version = await query("SHOW server_version;");
  const maxConnections = await query("SHOW max_connections;");
  // current_database() works whether we connected via DATABASE_URL or POSTGRES_DB.
  const openedConnections = await query(
    "SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname = current_database();",
  );

  return Response.json({
    updated_at: new Date().toISOString(),
    dependencies: {
      database: {
        version: version.rows[0].server_version,
        max_connections: Number(maxConnections.rows[0].max_connections),
        opened_connections: openedConnections.rows[0].count,
      },
    },
  });
}
