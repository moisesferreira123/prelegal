# Prelegal — Criador de NDA Mútuo

Aplicação Next.js (App Router) para preencher um **Mutual Non-Disclosure Agreement** (Common Paper MNDA v1.1), visualizar o documento em tempo real e baixá-lo em PDF gerado no navegador.

## Requisitos

- Node.js 20+
- pnpm

## Scripts

```bash
pnpm install
pnpm dev        # servidor de desenvolvimento
pnpm test       # testes unitários e de componentes (Vitest)
pnpm lint       # ESLint
pnpm typecheck  # TypeScript
pnpm build      # build de produção
```

Os scripts `dev`, `build`, `lint`, `typecheck` e `test` executam `pnpm sync:templates` antes, que sincroniza `../templates/Mutual-NDA.md` para `src/lib/templates.generated.ts`.

## Estrutura

- `src/lib/`: camada pura — tipos, datas, validação, parsing do template, modelo do documento, definição/geração de PDF e persistência segura de rascunho em `localStorage`.
- `src/components/`: formulário, campos das partes, pré-visualização e componente orquestrador.
- `src/app/`: layout, página e estilos (Tailwind CSS).

## Comportamento

- Interface em pt-BR; documento em inglês com datas por extenso (`December 18, 2026`).
- Todos os campos são obrigatórios, exceto modificações (vazio exibe `None`).
- Anos de prazo são inteiros de 1 a 99; 29/02 + N anos vira 28/02 em ano não bissexto.
- O download do PDF é bloqueado enquanto houver erros de validação.
- Rascunhos são salvos em `localStorage` (`prelegal:mnda-draft`); dados corrompidos ou parciais são ignorados.
