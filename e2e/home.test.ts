import { type ChildProcess, spawn } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

let server: ChildProcess;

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

  throw new Error(`Servidor não respondeu em ${BASE_URL}`);
}

beforeAll(async () => {
  // Chama o binário do Next direto (não `npm start`) para o kill atingir o servidor.
  server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], {
    stdio: "inherit",
  });

  await waitForServer();
}, 40_000);

afterAll(() => {
  server?.kill();
});

describe("servidor de produção", () => {
  it("a home responde 200 e mostra 'Em construção'", async () => {
    const response = await fetch(BASE_URL);

    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Em construção");
  });

  it("um endereço inexistente responde 404", async () => {
    const response = await fetch(`${BASE_URL}/pagina-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
