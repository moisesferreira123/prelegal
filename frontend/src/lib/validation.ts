import { isValidIsoDate } from "@/lib/dates";
import type { NdaFormData, NdaValidationErrors, PartyFormData } from "@/lib/nda-types";

const YEARS_ERROR = "Informe um número inteiro entre 1 e 99.";

function isBlank(value: string): boolean {
  return value.trim().length === 0;
}

function isValidYears(value: string): boolean {
  if (!/^\d+$/.test(value.trim())) return false;
  const years = Number(value);
  return Number.isInteger(years) && years >= 1 && years <= 99;
}

const PARTY_FIELD_LABELS: Record<keyof PartyFormData, string> = {
  signature: "a assinatura",
  printName: "o nome completo",
  title: "o cargo",
  company: "a empresa",
  noticeAddress: "o endereço de notificação",
  date: "a data",
};

function validateParty(
  party: PartyFormData,
  partyNumber: 1 | 2,
  errors: NdaValidationErrors,
): void {
  for (const field of Object.keys(PARTY_FIELD_LABELS) as Array<keyof PartyFormData>) {
    const key = `party${partyNumber}.${field}` as const;
    const value = party[field];
    if (field === "date") {
      if (isBlank(value)) {
        errors[key] = `Informe a data da Parte ${partyNumber}.`;
      } else if (!isValidIsoDate(value)) {
        errors[key] = `Informe uma data válida para a Parte ${partyNumber}.`;
      }
      continue;
    }
    if (isBlank(value)) {
      errors[key] = `Informe ${PARTY_FIELD_LABELS[field]} da Parte ${partyNumber}.`;
    }
  }
}

export function validateNdaForm(data: NdaFormData): NdaValidationErrors {
  const errors: NdaValidationErrors = {};

  if (isBlank(data.purpose)) {
    errors.purpose = "Informe a finalidade (Purpose).";
  }

  if (isBlank(data.effectiveDate)) {
    errors.effectiveDate = "Informe a data de vigência.";
  } else if (!isValidIsoDate(data.effectiveDate)) {
    errors.effectiveDate = "Informe uma data de vigência válida.";
  }

  if (data.mndaTermType === "expires" && !isValidYears(data.mndaTermYears)) {
    errors.mndaTermYears = YEARS_ERROR;
  }

  if (
    data.confidentialityType === "years" &&
    !isValidYears(data.confidentialityYears)
  ) {
    errors.confidentialityYears = YEARS_ERROR;
  }

  if (isBlank(data.governingLaw)) {
    errors.governingLaw = "Informe a lei aplicável (Governing Law).";
  }

  if (isBlank(data.jurisdiction)) {
    errors.jurisdiction = "Informe a jurisdição.";
  }

  validateParty(data.party1, 1, errors);
  validateParty(data.party2, 2, errors);

  return errors;
}

export function isValidNdaForm(data: NdaFormData): boolean {
  return Object.keys(validateNdaForm(data)).length === 0;
}
