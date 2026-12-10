import { Client, type QueryConfig } from "pg";

export async function query(queryConfig: string | QueryConfig) {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });

  await client.connect();

  try {
    return await client.query(queryConfig);
  } finally {
    await client.end();
  }
}
