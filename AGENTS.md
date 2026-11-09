# AGENTS.md

Guia para agentes de IA que trabalharem neste repositório.

## Visão geral

`clone-tabnews-ai` é um clone do [TabNews](https://www.tabnews.com.br) — a comunidade de
notícias de tecnologia do Filipe Deschamps — sendo construído com agentes de IA como
projeto de estudo/prática.

Repositório: `github.com/caiotracera/clone-tabnews-ai`

## Stack

- Next.js com App Router
- React
- TypeScript
- Node.js

## Comandos

```bash
npm run dev     # servidor de desenvolvimento
npm run build   # build de produção
npm start       # serve o build (requer build antes)
```

## Convenções

- Prefira o App Router (`app/`) em vez de `pages/`.
- `tsconfig.json` usa `strict: false` e `allowJs: true` — não mude essas flags sem pedir.
- Siga o estilo do código já presente.
- Arquivos de conteúdo em português do Brasil, seguindo o público do TabNews.
