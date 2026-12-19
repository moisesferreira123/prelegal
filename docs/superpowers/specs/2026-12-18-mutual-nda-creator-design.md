# Mutual NDA Creator — Design

## Intent

Implement KAN-3: a web application where a user fills in key information for a Mutual Non-Disclosure Agreement (MNDA), sees the completed document, and downloads it locally as a PDF.

## Goals

- Capture every field from the Common Paper MNDA cover page, including both parties' signatures as text fields.
- Display a single document containing the completed Cover Page followed by the Standard Terms (`templates/Mutual-NDA.md` v1.1), with cover-page placeholders replaced by form values.
- Allow downloading the completed document as a PDF generated in the browser.
- Portuguese (pt-BR) interface; document content in English following the repository templates.
- Single responsive page with form and live document preview side by side.
- Persist drafts in `localStorage` only; no backend.

## Non-goals

- Backend, database, authentication, or multi-document selection.
- Other templates from `catalog.json`.
- E2E browser tests.

## Constraints & Decisions

- Location: `frontend/` inside the repository.
- Stack: Next.js App Router, TypeScript, Tailwind CSS, pnpm. Minimal dependencies.
- PDF: `pdfmake`, vector text/selectable content with automatic page breaks.
- Templates are synchronized from `../templates/Mutual-NDA.md` at command start into a generated TypeScript module to avoid duplication and drift.
- Version references in the cover page are aligned to Standard Terms v1.1.
- All fields are required except `MNDA Modifications`; empty modifications render as `None`.
- `Effective Date` and party dates default to today's local date.
- MNDA Term default: expires after 1 year; alternative: continues until terminated.
- Term of Confidentiality default: 1 year; alternative: in perpetuity.
- Year values are integers from 1 to 99. Expiration date = effective date + N years; Feb 29 maps to Feb 28 in non-leap years.
- Dates are displayed in English long form (e.g., `December 18, 2026`).
- UI validation messages in Portuguese; download blocked while invalid.
- Tests: Vitest + Testing Library; checks required: lint, typecheck, test, build.

## Architecture

- `src/lib/nda-types.ts`: form and document model types.
- `src/lib/nda-defaults.ts`: default form values.
- `src/lib/dates.ts`: local date helpers, formatting, year addition with clamping.
- `src/lib/validation.ts`: field-level validation returning Portuguese messages.
- `src/lib/template.ts`: placeholder-filling and Markdown-ish parsing of the Standard Terms into sections.
- `src/lib/document-model.ts`: builds a renderer-agnostic `NdaDocumentModel` used by both preview and PDF.
- `src/lib/pdf-document.ts`: pure mapping from document model to pdfmake definition.
- `src/lib/pdf.ts`: browser-only dynamic import and download invocation.
- `src/lib/storage.ts`: safe localStorage draft read/write.
- `src/components/*`: form, party fields, preview, and orchestrating client component.

## Review Focus

- Empty or whitespace-only optional modifications should render `None` without breaking layout.
- Corrupted or partial localStorage data must be ignored gracefully rather than crashing the page.
- Rapid or empty submission must not trigger PDF generation when required fields are missing.
- Leap-day effective dates must not roll into March when adding years.
- Placeholder values containing HTML-like characters must render as plain text.
