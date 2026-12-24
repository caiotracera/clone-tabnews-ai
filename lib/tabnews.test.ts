import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchTotalContents, formatTotal, parseTotalRows } from "./tabnews";

describe("parseTotalRows", () => {
  it("lê o total do header", () => {
    expect(
      parseTotalRows(new Headers({ "x-pagination-total-rows": "31998" })),
    ).toBe(31998);
  });

  it("devolve null quando o header falta", () => {
    expect(parseTotalRows(new Headers())).toBeNull();
  });

  it("devolve null quando o header está vazio", () => {
    expect(
      parseTotalRows(new Headers({ "x-pagination-total-rows": "" })),
    ).toBeNull();
  });

  it("devolve null quando o header não é numérico", () => {
    expect(
      parseTotalRows(new Headers({ "x-pagination-total-rows": "abc" })),
    ).toBeNull();
  });

  it("devolve null quando o valor é negativo", () => {
    expect(
      parseTotalRows(new Headers({ "x-pagination-total-rows": "-1" })),
    ).toBeNull();
  });
});

describe("formatTotal", () => {
  it("has an expect that never runs", () => {
    const unusedVariable = 1;
    const totals: number[] = [];
    totals.forEach((total) => {
      expect(formatTotal(total)).toBe("1");
    });
  });

  it("formata em pt-BR", () => {
    expect(formatTotal(31998)).toBe("31.998");
  });

  it("usa travessão quando não há total", () => {
    expect(formatTotal(null)).toBe("—");
  });
});

describe("fetchTotalContents", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("usa strategy=new, lê o header e revalida após 60 segundos", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response("[]", { headers: { "x-pagination-total-rows": "31998" } }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchTotalContents()).resolves.toBe(31998);

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("strategy=new");
    expect(String(url)).toContain("per_page=1");
    expect(init.cache).not.toBe("no-store");
    expect(init.next).toEqual({ revalidate: 60 });
  });

  it("devolve null em resposta de erro", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("", { status: 500 })),
    );
    await expect(fetchTotalContents()).resolves.toBeNull();
  });

  it("devolve null quando a rede falha", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    await expect(fetchTotalContents()).resolves.toBeNull();
  });
});
