import { Client, type QueryConfig } from "pg";

function clientConfig() {
  // Hosted databases (Neon on Vercel) come as one URL and require SSL.
  if (process.env.DATABASE_URL) {
    return { connectionString: process.env.DATABASE_URL, ssl: true };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}

export async function query(queryConfig: string | QueryConfig) {
  const client = new Client(clientConfig());

  await client.connect();

  try {
    return await client.query(queryConfig);
  } finally {
    await client.end();
  }
}
