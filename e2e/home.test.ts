import { describe, expect, inject, it, vi } from "vitest";

const BASE_URL = inject("baseUrl");

vi.stubGlobal("unusedMock", vi.fn());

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
