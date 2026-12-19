# Mutual NDA Creator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the `frontend/` Next.js application for KAN-3 that collects Mutual NDA form data, previews the completed document, and downloads it as PDF.

**Architecture:** Next.js App Router client app with a pure library layer (types, dates, validation, template parsing, document model, PDF definition, storage) and React components rendering a live preview. Templates sync from `../templates/Mutual-NDA.md` into a generated module.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind CSS, pdfmake, Vitest, Testing Library, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-18-mutual-nda-creator-design.md`

## Global Constraints

- Interface em pt-BR; documento em inglês.
- Todos os campos obrigatórios exceto `MNDA Modifications`; vazio exibe `None`.
- Datas exibidas por extenso em inglês (`December 18, 2026`).
- Anos inteiros de 1 a 99; 29/02 + N anos → 28/02 em ano não bissexto.
- Documento = Cover Page + Standard Terms v1.1, placeholders substituídos.
- Sem backend; rascunho em `localStorage` com fallback seguro.
- Checks finais: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.

## Review Focus

- Modificações vazias/só espaços → `None`.
- `localStorage` corrompido/parcial ignorado sem crash.
- Submissão inválida não gera PDF.
- 29/02 não vira 01/03 ao somar anos.
- Valores com caracteres tipo HTML renderizam como texto plano.

### Task 1: Scaffold and configuration

**Files:** `frontend/package.json`, `frontend/tsconfig.json`, `frontend/next.config.ts`, `frontend/postcss.config.mjs`, `frontend/eslint.config.mjs`, `frontend/vitest.config.ts`, `frontend/vitest.setup.ts`, `frontend/scripts/sync-templates.mjs`, `frontend/.gitignore`.

- [ ] Create the frontend workspace files, install dependencies with pnpm.
- [ ] Add template sync script and scripts for dev/build/lint/typecheck/test.
- [ ] Commit scaffold.

### Task 2: Types, defaults, and dates (TDD)

**Files:** `src/lib/nda-types.ts`, `src/lib/nda-defaults.ts`, `src/lib/dates.ts`, `src/lib/__tests__/dates.test.ts`.

- [ ] Write failing tests for `formatUsDate`, `addYearsClamped`, `getTodayISO`, `createDefaultNdaData`.
- [ ] Implement minimal code; verify green; commit.

### Task 3: Validation (TDD)

**Files:** `src/lib/validation.ts`, `src/lib/__tests__/validation.test.ts`.

- [ ] Write failing tests for required fields, invalid dates, years bounds/integers, optional modifications, party fields.
- [ ] Implement `validateNdaForm`; verify green; commit.

### Task 4: Template parsing and document model (TDD)

**Files:** `src/lib/template.ts`, `src/lib/document-model.ts`, `src/lib/__tests__/document-model.test.ts`.

- [ ] Write failing tests for placeholder replacement, selected options, modifications `None`, version 1.1, party table, plain-text safety.
- [ ] Implement and verify green; commit.

### Task 5: Storage (TDD)

**Files:** `src/lib/storage.ts`, `src/lib/__tests__/storage.test.ts`.

- [ ] Write failing tests for round-trip, invalid JSON, partial/invalid schema, storage errors.
- [ ] Implement and verify green; commit.

### Task 6: PDF generation (TDD)

**Files:** `src/lib/pdf-document.ts`, `src/lib/pdf.ts`, `src/lib/__tests__/pdf-document.test.ts`, `src/lib/__tests__/pdf.test.ts`.

- [ ] Write failing tests for PDF definition content/table/sections and download invocation.
- [ ] Implement and verify green; commit.

### Task 7: UI components (TDD)

**Files:** `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/components/NdaCreator.tsx`, `src/components/NdaForm.tsx`, `src/components/PartyFields.tsx`, `src/components/NdaPreview.tsx`, `src/components/__tests__/NdaCreator.test.tsx`.

- [ ] Write failing component tests for live preview, validation errors, blocked download, successful download, draft restoration.
- [ ] Implement components and styling; verify green; commit.

### Task 8: Final checks and docs

**Files:** `frontend/README.md`.

- [ ] Add concise frontend README.
- [ ] Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`; fix issues; commit.
