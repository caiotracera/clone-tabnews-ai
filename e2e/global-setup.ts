import { type ChildProcess, spawn } from "node:child_process";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

// `next start` only loads .env.production, so load the local database credentials here.
process.loadEnvFile(".env.development");

async function waitForServer(timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    try {
      await fetch(BASE_URL);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  throw new Error(`Server did not respond at ${BASE_URL}`);
}

let server: ChildProcess;

export async function setup({ provide }) {
  // Calls the Next binary directly (not `npm start`) so kill reaches the server.
  server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], {
    stdio: "inherit",
  });

  await waitForServer();
  provide("baseUrl", BASE_URL);
}

export function teardown() {
  server?.kill();
}

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
  }
}
