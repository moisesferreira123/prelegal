import type { NdaValidationErrors, PartyFormData } from "@/lib/nda-types";

interface PartyFieldsProps {
  partyNumber: 1 | 2;
  value: PartyFormData;
  errors: NdaValidationErrors;
  onChange: (patch: Partial<PartyFormData>) => void;
}

interface FieldConfig {
  key: keyof PartyFormData;
  label: string;
  type?: "text" | "email" | "date";
  placeholder?: string;
}

const FIELDS: FieldConfig[] = [
  { key: "signature", label: "Assinatura", placeholder: "Nome de quem assina" },
  { key: "printName", label: "Nome completo", placeholder: "Nome completo" },
  { key: "title", label: "Cargo", placeholder: "Cargo" },
  { key: "company", label: "Empresa", placeholder: "Nome da empresa" },
  {
    key: "noticeAddress",
    label: "Endereço de notificação",
    placeholder: "E-mail ou endereço postal",
  },
  { key: "date", label: "Data", type: "date" },
];

export function PartyFields({
  partyNumber,
  value,
  errors,
  onChange,
}: PartyFieldsProps) {
  return (
    <fieldset className="rounded-lg border border-slate-200 p-4">
      <legend className="px-1 text-sm font-semibold text-slate-800">
        Parte {partyNumber}
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map((field) => {
          const id = `party${partyNumber}.${field.key}`;
          const errorId = `${id}-error`;
          const label = `${field.label} (Parte ${partyNumber})`;
          const error = errors[`party${partyNumber}.${field.key}`];
          return (
            <div key={field.key} className="flex flex-col gap-1">
              <label htmlFor={id} className="text-sm font-medium text-slate-700">
                {label}
              </label>
              <input
                id={id}
                name={id}
                type={field.type ?? "text"}
                value={value[field.key]}
                placeholder={field.placeholder}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                onChange={(event) =>
                  onChange({ [field.key]: event.target.value })
                }
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200"
              />
              {error ? (
                <p id={errorId} className="text-xs font-medium text-red-600">
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
