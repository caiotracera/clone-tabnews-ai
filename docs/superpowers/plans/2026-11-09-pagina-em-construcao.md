# Página "Em construção" — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir a home por uma página "Em construção" com a identidade do TabNews, total de conteúdos lido da API pública a cada acesso, link para o site oficial e confete no carregamento.

**Architecture:** `app/page.tsx` é um server component que busca o total a cada requisição (sem cache) e renderiza frase, número e link. A única ilha client é `components/Confetti.tsx`, que anima com `react-confetti` após o mount. A leitura/parse da API fica isolada em `lib/tabnews.ts`, testável sem rede.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, `react-confetti` 6.4.0, Vitest (primeiro framework de testes do repo).

**Spec:** `docs/superpowers/specs/2026-11-09-pagina-em-construcao-design.md`

## Global Constraints

- Textos fixos em pt-BR; frase exata: `Estamos nesse exato momento reconstruindo o TabNews, um lugar na internet para quem trabalha com tecnologia e precisa consumir conteúdos com valor concreto`
- API: `https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1&page=1`, total em `x-pagination-total-rows`. **Nunca** `strategy=relevant`.
- Site oficial: `https://www.tabnews.com.br`
- Leitura a cada acesso: `cache: "no-store"` + `export const dynamic = "force-dynamic"` na página.
- Falha da API nunca derruba a página: total vira `—`.
- Paleta: fundo `#0d1117`, texto `#f0f6fc`, texto secundário `#9198a1`, link `#4493f8`, borda `#3d444d`.
- TypeScript com `strict: false`; não mudar flags do `tsconfig.json`.

## Review Focus

- API fora do ar, lenta ou devolvendo 5xx → página ainda responde 200 e mostra `—`, nunca `NaN` nem erro de build.
- Header ausente, vazio ou não numérico → `—`.
- Confete cobrindo a tela não pode bloquear o clique no link (canvas precisa de `pointer-events: none`).
- Estratégia errada na URL devolveria 172 em vez de ~32.000 — o teste do módulo de dados trava a URL.
- Componente client acessando `window` durante o SSR quebraria o build — o hook de tamanho só pode ler `window` dentro de `useEffect`.

---

### Task 1: Módulo de dados `lib/tabnews.ts` + Vitest

**Files:**
- Create: `lib/tabnews.ts`
- Create: `lib/tabnews.test.ts`
- Modify: `package.json` (devDependency `vitest`, script `test`)

**Interfaces:**
- Produces:
  - `TABNEWS_URL: string` (constante, `https://www.tabnews.com.br`)
  - `parseTotalRows(headers: Headers): number | null`
  - `formatTotal(total: number | null): string`
  - `fetchTotalContents(): Promise<number | null>`

- [ ] **Step 1: Instalar o Vitest e criar o script**

```bash
npm install -D vitest
```

Em `package.json`, adicionar em `scripts`: `"test": "vitest run"`.

- [ ] **Step 2: Escrever os testes que falham**

`lib/tabnews.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchTotalContents, formatTotal, parseTotalRows } from "./tabnews";

describe("parseTotalRows", () => {
  it("lê o total do header", () => {
    expect(parseTotalRows(new Headers({ "x-pagination-total-rows": "31998" }))).toBe(31998);
  });

  it("devolve null quando o header falta", () => {
    expect(parseTotalRows(new Headers())).toBeNull();
  });

  it("devolve null quando o header não é numérico", () => {
    expect(parseTotalRows(new Headers({ "x-pagination-total-rows": "abc" }))).toBeNull();
  });

  it("devolve null quando o valor é negativo", () => {
    expect(parseTotalRows(new Headers({ "x-pagination-total-rows": "-1" }))).toBeNull();
  });
});

describe("formatTotal", () => {
  it("formata em pt-BR", () => {
    expect(formatTotal(31998)).toBe("31.998");
  });

  it("usa travessão quando não há total", () => {
    expect(formatTotal(null)).toBe("—");
  });
});

describe("fetchTotalContents", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("usa strategy=new e lê o header", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("[]", { headers: { "x-pagination-total-rows": "31998" } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchTotalContents()).resolves.toBe(31998);

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("strategy=new");
    expect(String(url)).toContain("per_page=1");
    expect(init.cache).toBe("no-store");
  });

  it("devolve null em resposta de erro", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 500 })));
    await expect(fetchTotalContents()).resolves.toBeNull();
  });

  it("devolve null quando a rede falha", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    await expect(fetchTotalContents()).resolves.toBeNull();
  });
});
```

- [ ] **Step 3: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL — `Failed to resolve import "./tabnews"`.

- [ ] **Step 4: Implementar `lib/tabnews.ts`**

```ts
export const TABNEWS_URL = "https://www.tabnews.com.br";

const CONTENTS_URL = `${TABNEWS_URL}/api/v1/contents?strategy=new&page=1&per_page=1`;

export function parseTotalRows(headers: Headers): number | null {
  // Header não existe, não é inteiro ou é negativo -> null
  return null;
}

export function formatTotal(total: number | null): string {
  // null -> "—"; número -> toLocaleString("pt-BR")
  return "";
}

export async function fetchTotalContents(): Promise<number | null> {
  // fetch(CONTENTS_URL, { cache: "no-store", signal: AbortSignal.timeout(5000) })
  // !res.ok -> null; exceção -> null; senão parseTotalRows(res.headers)
  return null;
}
```

- [ ] **Step 5: Rodar e ver passar**

Run: `npm test`
Expected: PASS — 9 testes verdes.

- [ ] **Step 6: Commit**

```bash
git add lib/tabnews.ts lib/tabnews.test.ts package.json package-lock.json
git commit -m "Add TabNews contents total fetch with tests"
```

---

### Task 2: Página em construção (server component + estilos)

**Files:**
- Modify: `app/page.tsx` (substituir inteiro)
- Create: `app/page.module.css`

**Interfaces:**
- Consumes: `fetchTotalContents`, `formatTotal`, `TABNEWS_URL` de `lib/tabnews.ts` (Task 1).

- [ ] **Step 1: Implementar `app/page.tsx`**

Requisitos: `export const dynamic = "force-dynamic"`; `const total = await fetchTotalContents()`; renderizar, dentro de `<main>` com classes do módulo:

1. Ícone da marca (SVG inline, `viewBox="0 0 24 24"`, `fill="currentColor"`, `width/height={32}`, `aria-hidden="true"`) + texto "TabNews" — o `path` é o do ícone oficial, copiado do header de tabnews.com.br:

```tsx
<path fillRule="evenodd" clipRule="evenodd" d="M18.9999 4C20.6568 4 21.9999 5.34315 21.9999 7V17C21.9999 18.6569 20.6568 20 18.9999 20H4.99994C3.34308 20 1.99994 18.6569 1.99994 17V7C1.99994 5.34315 3.34308 4 4.99994 4H18.9999ZM19.9999 9.62479H13C12.4478 9.62479 11.8442 9.20507 11.652 8.68732L10.6542 6H4.99994C4.44765 6 3.99994 6.44772 3.99994 7V17C3.99994 17.5523 4.44765 18 4.99994 18H18.9999C19.5522 18 19.9999 17.5523 19.9999 17V9.62479Z" />
```

2. `<h1>Em construção</h1>`
3. `<p>` com a frase exata dos Global Constraints.
4. Linha com o total: `{formatTotal(total)}` + rótulo "conteúdos publicados no TabNews" (número em destaque com `aria-live="polite"` não é necessário — renderizado no servidor).
5. `<a href={TABNEWS_URL} target="_blank" rel="noreferrer">Visitar o TabNews</a>`
6. `<Confetti />` (será criado na Task 3; por ora, pode ficar de fora do JSX e ser adicionado lá).

`app/page.module.css`: centralizar em coluna, `min-height: 100vh`, fundo `#0d1117`, cor `#f0f6fc`, fonte `system-ui, sans-serif`, `padding: 2rem`, `gap` entre blocos, `max-width: 640px` no parágrafo, link `#4493f8` sublinhado no hover, marca com `letter-spacing`, bordas `#3d444d` onde houver divisória, e `line-height: 1.6`.

- [ ] **Step 2: Verificar no servidor de desenvolvimento**

```bash
npm run dev &
sleep 5
curl -s http://localhost:3000 | grep -c "Estamos nesse exato momento reconstruindo o TabNews"
curl -s http://localhost:3000 | grep -o 'Em construção'
curl -s http://localhost:3000 | grep -o 'href="https://www.tabnews.com.br"'
kill %1
```

Expected: `1`, `Em construção`, `href="https://www.tabnews.com.br"`.

- [ ] **Step 3: Conferir que o número bate com a API**

```bash
curl -sI 'https://www.tabnews.com.br/api/v1/contents?strategy=new&page=1&per_page=1' | grep -i x-pagination-total-rows
```

Rodar `npm run dev` e comparar o número exibido na página com o header acima (mesma ordem de grandeza; pode variar entre as duas chamadas).

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx app/page.module.css
git commit -m "Replace home with TabNews under-construction page"
```

---

### Task 3: Confete no carregamento

**Files:**
- Create: `components/Confetti.tsx`
- Modify: `app/page.tsx` (renderizar `<Confetti />`)

**Interfaces:**
- Produces: `export default function Confetti(): JSX.Element` — zero props, sem efeito em SSR.

- [ ] **Step 1: Instalar a dependência**

```bash
npm install react-confetti
```

- [ ] **Step 2: Implementar `components/Confetti.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import ReactConfetti from "react-confetti";

export default function Confetti() {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const update = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  if (size.width === 0 || size.height === 0) return null;

  return (
    <ReactConfetti
      width={size.width}
      height={size.height}
      numberOfPieces={300}
      recycle={false}
      gravity={0.25}
      colors={["#4493f8", "#3fb950", "#d29922", "#ab7df8", "#f85149", "#f0f6fc"]}
    />
  );
}
```

`window` só é acessado dentro de `useEffect`. Não passar `style` que habilite `pointer-events`.

- [ ] **Step 3: Renderizar na página**

Em `app/page.tsx`, importar `Confetti` e incluir `<Confetti />` como primeiro filho do `<main>`.

- [ ] **Step 4: Build de produção**

```bash
npm run build
```

Expected: build conclui sem erro de SSR (`window is not defined` não pode aparecer).

- [ ] **Step 5: Conferir no navegador**

`npm run dev`, abrir `http://localhost:3000` e verificar: confete dispara ao carregar, some sozinho, e o link "Visitar o TabNews" continua clicável durante a animação.

- [ ] **Step 6: Commit**

```bash
git add components/Confetti.tsx app/page.tsx package.json package-lock.json
git commit -m "Animate page load with confetti"
```
