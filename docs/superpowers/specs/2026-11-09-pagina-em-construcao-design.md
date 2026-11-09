# Página "Em construção" — design

Data: 2026-11-09
Status: aguardando aprovação

## Intenção

A home atual (`app/page.tsx`) é só `<h1>clone-tabnews-ai</h1>`. O objetivo é substituí-la por
uma página "Em construção" com a cara do TabNews, que:

1. mostre a frase: "Estamos nesse exato momento reconstruindo o TabNews, um lugar na internet
   para quem trabalha com tecnologia e precisa consumir conteúdos com valor concreto";
2. exiba o total de conteúdos publicados no TabNews, lido da API pública **a cada acesso**;
3. tenha um link para o site oficial (https://www.tabnews.com.br);
4. dispare uma animação de confete no carregamento, com `react-confetti`.

## Goals

- Substituir a home; nenhuma rota nova.
- Total ao vivo (sem cache entre requisições), correto e legível em pt-BR.
- Visual alinhado à identidade do TabNews: tema escuro no estilo GitHub Primer, que é a base
  visual do site original (`#0d1117` de fundo, `#f0f6fc` de texto, links azuis `#4493f8`),
  com o ícone de marca e o nome "TabNews".
- Confete apenas no cliente, isolado da renderização do conteúdo.

## Non-goals

- Toggle de tema claro/escuro, header, footer ou navegação.
- Testes end-to-end ou de integração.
- Cache/ISR do total, tratamento elaborado de indisponibilidade da API, retry.
- Internacionalização: textos fixos em pt-BR.

## Constraints

- Next.js 16 (App Router) + React 19 + TypeScript; sem framework de UI ou de testes.
- `react-confetti` 6.4.0 declara suporte a React 19, mas depende de DOM: precisa ser
  componente client e receber as dimensões da janela.
- A API `GET https://www.tabnews.com.br/api/v1/contents` **não devolve o total no corpo**;
  o total vem no header `x-pagination-total-rows`. Estratégia importa:
  `strategy=relevant` (padrão) conta apenas posts recentes (hoje ~172);
  `strategy=new` devolve o total real (hoje 31.998).

## Abordagens consideradas

1. **Server component + ilha client só para o confete (escolhida).** O número é buscado no
   servidor a cada requisição e já vem no HTML. Sem flash de "carregando", sem depender de
   CORS, e o único JavaScript de interatividade é o confete.
2. **Tudo no client (`useEffect` + fetch).** Funciona (a API libera CORS), mas o número
   aparece depois da hidratação, some no HTML inicial e adiciona estado de carregamento sem
   ganho.
3. **API route própria (`/api/total`).** Uma camada a mais entre o servidor e a API pública;
   só se justificaria com cache, autenticação ou agregação — nenhum dos três existe aqui.

## Decisões

- `fetch(..., { cache: "no-store" })` no server component; sem `revalidate`.
- Total lido de `x-pagination-total-rows` com `strategy=new&per_page=1`.
- Formatação `toLocaleString("pt-BR")` (ex.: `31.998`).
- Se a API falhar ou o header vier ausente: exibir `—` no lugar do número, e a página continua
  funcionando (o link oficial e o confete não dependem disso).
- Confete em componente client dedicado, com `react-confetti` e um hook de tamanho da janela;
- Link oficial abre em nova aba (`target="_blank"`, `rel="noreferrer"`).
- Paleta de confete derivada da identidade: amarelo, azul, verde, roxo e vermelho do Primer.

## O que fica com o builder

- Props finais do confete (duração, quantidade de peças, reciclagem) e enquadramento visual.
- Tipografia, espaçamentos e responsividade da página.
