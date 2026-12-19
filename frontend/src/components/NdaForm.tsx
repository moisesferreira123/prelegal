import type { FormEvent } from "react";
import { PartyFields } from "@/components/PartyFields";
import type {
  ConfidentialityType,
  MndaTermType,
  NdaFormData,
  NdaValidationErrors,
  PartyFormData,
} from "@/lib/nda-types";

interface NdaFormProps {
  data: NdaFormData;
  errors: NdaValidationErrors;
  submitting: boolean;
  onChange: (next: NdaFormData) => void;
  onSubmit: () => void;
}

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  placeholder?: string;
  type?: "text" | "date" | "number";
  multiline?: boolean;
  onChange: (value: string) => void;
}

function TextField({
  id,
  label,
  value,
  error,
  placeholder,
  type = "text",
  multiline = false,
  onChange,
}: TextFieldProps) {
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : undefined;
  const inputClass =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200";

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          name={id}
          rows={3}
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
      )}
      {error ? (
        <p id={errorId} className="text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function NdaForm({
  data,
  errors,
  submitting,
  onChange,
  onSubmit,
}: NdaFormProps) {
  const update = <K extends keyof NdaFormData>(
    key: K,
    value: NdaFormData[K],
  ) => onChange({ ...data, [key]: value });

  const updateParty = (partyNumber: 1 | 2, patch: Partial<PartyFormData>) => {
    const key = partyNumber === 1 ? "party1" : "party2";
    onChange({ ...data, [key]: { ...data[key], ...patch } });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        id="purpose"
        label="Finalidade (Purpose)"
        value={data.purpose}
        error={errors.purpose}
        placeholder="Ex.: Evaluating whether to enter into a business relationship"
        multiline
        onChange={(value) => update("purpose", value)}
      />

      <TextField
        id="effectiveDate"
        label="Data de vigência (Effective Date)"
        type="date"
        value={data.effectiveDate}
        error={errors.effectiveDate}
        onChange={(value) => update("effectiveDate", value)}
      />

      <fieldset className="rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-800">
          Prazo do MNDA (MNDA Term)
        </legend>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="radio"
              name="mndaTermType"
              checked={data.mndaTermType === "expires"}
              onChange={() => update("mndaTermType", "expires" as MndaTermType)}
            />
            Expira após um número de anos a partir da Data de vigência
          </label>
          {data.mndaTermType === "expires" ? (
            <TextField
              id="mndaTermYears"
              label="Anos do prazo do MNDA"
              type="number"
              value={data.mndaTermYears}
              error={errors.mndaTermYears}
              onChange={(value) => update("mndaTermYears", value)}
            />
          ) : null}
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="radio"
              name="mndaTermType"
              checked={data.mndaTermType === "continues"}
              onChange={() =>
                update("mndaTermType", "continues" as MndaTermType)
              }
            />
            Continua até ser rescindido nos termos do MNDA
          </label>
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-800">
          Prazo de confidencialidade (Term of Confidentiality)
        </legend>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="radio"
              name="confidentialityType"
              checked={data.confidentialityType === "years"}
              onChange={() =>
                update("confidentialityType", "years" as ConfidentialityType)
              }
            />
            Protegida por um número de anos a partir da Data de vigência
          </label>
          {data.confidentialityType === "years" ? (
            <TextField
              id="confidentialityYears"
              label="Anos de confidencialidade"
              type="number"
              value={data.confidentialityYears}
              error={errors.confidentialityYears}
              onChange={(value) => update("confidentialityYears", value)}
            />
          ) : null}
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="radio"
              name="confidentialityType"
              checked={data.confidentialityType === "inPerpetuity"}
              onChange={() =>
                update(
                  "confidentialityType",
                  "inPerpetuity" as ConfidentialityType,
                )
              }
            />
            Perpétua
          </label>
        </div>
      </fieldset>

      <TextField
        id="governingLaw"
        label="Lei aplicável (Governing Law)"
        value={data.governingLaw}
        error={errors.governingLaw}
        placeholder="Ex.: Delaware"
        onChange={(value) => update("governingLaw", value)}
      />

      <TextField
        id="jurisdiction"
        label="Jurisdição (Jurisdiction)"
        value={data.jurisdiction}
        error={errors.jurisdiction}
        placeholder="Ex.: New Castle, DE"
        onChange={(value) => update("jurisdiction", value)}
      />

      <TextField
        id="modifications"
        label="Modificações do MNDA (opcional)"
        value={data.modifications}
        placeholder="Deixe em branco para exibir None no documento"
        multiline
        onChange={(value) => update("modifications", value)}
      />

      <PartyFields
        partyNumber={1}
        value={data.party1}
        errors={errors}
        onChange={(patch) => updateParty(1, patch)}
      />
      <PartyFields
        partyNumber={2}
        value={data.party2}
        errors={errors}
        onChange={(patch) => updateParty(2, patch)}
      />

      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Gerando PDF..." : "Baixar PDF"}
      </button>
    </form>
  );
}
