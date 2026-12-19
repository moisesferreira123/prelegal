"use client";

import { useEffect, useMemo, useState } from "react";
import { NdaForm } from "@/components/NdaForm";
import { NdaPreview } from "@/components/NdaPreview";
import { buildNdaDocument } from "@/lib/document-model";
import { createDefaultNdaData } from "@/lib/nda-defaults";
import type { NdaFormData, NdaValidationErrors } from "@/lib/nda-types";
import { downloadNdaPdf } from "@/lib/pdf";
import { loadNdaDraft, saveNdaDraft } from "@/lib/storage";
import { validateNdaForm } from "@/lib/validation";

export function NdaCreator() {
  const [data, setData] = useState<NdaFormData>(() => createDefaultNdaData());
  const [errors, setErrors] = useState<NdaValidationErrors>({});
  const [hydrated, setHydrated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    const draft = loadNdaDraft();
    if (draft) {
      setData(draft);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveNdaDraft(data);
  }, [data, hydrated]);

  const model = useMemo(() => buildNdaDocument(data), [data]);

  const handleChange = (next: NdaFormData) => {
    setData(next);
    setDownloadError(null);
    setErrors((current) => {
      if (Object.keys(current).length === 0) return current;
      return validateNdaForm(next);
    });
  };

  const handleSubmit = async () => {
    const validationErrors = validateNdaForm(data);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    setSubmitting(true);
    setDownloadError(null);
    try {
      await downloadNdaPdf(buildNdaDocument(data));
    } catch {
      setDownloadError(
        "Não foi possível gerar o PDF. Tente novamente em instantes.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 lg:px-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-900">
          Criador de NDA Mútuo
        </h1>
        <p className="text-sm text-slate-600">
          Preencha os campos abaixo para gerar um Mutual Non-Disclosure
          Agreement. O documento é atualizado em tempo real e pode ser baixado
          em PDF.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="flex flex-col gap-4" aria-label="Formulário do NDA">
          {hasErrors ? (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              Corrija os campos destacados antes de baixar o PDF.
            </div>
          ) : null}
          {downloadError ? (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {downloadError}
            </div>
          ) : null}
          <NdaForm
            data={data}
            errors={errors}
            submitting={submitting}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        </section>

        <section className="flex flex-col gap-3" aria-label="Pré-visualização do documento">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Pré-visualização do documento
          </h2>
          <NdaPreview model={model} />
        </section>
      </div>
    </main>
  );
}
