import { describe, expect, it } from "vitest";
import { createDefaultNdaData } from "@/lib/nda-defaults";
import type { NdaFormData } from "@/lib/nda-types";
import { validateNdaForm } from "@/lib/validation";

function validData(): NdaFormData {
  return {
    ...createDefaultNdaData("2026-12-18"),
    purpose: "Evaluating a business relationship",
    governingLaw: "Delaware",
    jurisdiction: "New Castle, DE",
    party1: {
      signature: "Alice",
      printName: "Alice Smith",
      title: "CEO",
      company: "Acme Inc.",
      noticeAddress: "alice@acme.test",
      date: "2026-12-18",
    },
    party2: {
      signature: "Bob",
      printName: "Bob Jones",
      title: "CTO",
      company: "Beta LLC",
      noticeAddress: "bob@beta.test",
      date: "2026-12-18",
    },
  };
}

describe("validateNdaForm", () => {
  it("returns no errors for a complete valid form", () => {
    expect(validateNdaForm(validData())).toEqual({});
  });

  it("does not require modifications", () => {
    const data = validData();
    data.modifications = "";
    expect(validateNdaForm(data)).toEqual({});
  });

  it("reports missing required top-level fields", () => {
    const errors = validateNdaForm(createDefaultNdaData("2026-12-18"));
    expect(errors.purpose).toBe("Informe a finalidade (Purpose).");
    expect(errors.governingLaw).toBe("Informe a lei aplicável (Governing Law).");
    expect(errors.jurisdiction).toBe("Informe a jurisdição.");
    expect(errors.effectiveDate).toBeUndefined();
  });

  it("treats whitespace-only values as missing", () => {
    const data = validData();
    data.purpose = "   ";
    expect(validateNdaForm(data).purpose).toBe("Informe a finalidade (Purpose).");
    data.purpose = "";
    expect(validateNdaForm(data).purpose).toBe("Informe a finalidade (Purpose).");
  });

  it("reports missing party fields", () => {
    const data = validData();
    data.party1.signature = "";
    data.party2.noticeAddress = " ";
    const errors = validateNdaForm(data);
    expect(errors["party1.signature"]).toBe("Informe a assinatura da Parte 1.");
    expect(errors["party2.noticeAddress"]).toBe(
      "Informe o endereço de notificação da Parte 2.",
    );
  });

  it("rejects invalid dates", () => {
    const data = validData();
    data.effectiveDate = "2026-02-30";
    data.party1.date = "not-a-date";
    const errors = validateNdaForm(data);
    expect(errors.effectiveDate).toBe("Informe uma data de vigência válida.");
    expect(errors["party1.date"]).toBe("Informe uma data válida para a Parte 1.");
  });

  it("validates MNDA term years only when term type is expires", () => {
    const data = validData();
    data.mndaTermYears = "0";
    expect(validateNdaForm(data).mndaTermYears).toBe(
      "Informe um número inteiro entre 1 e 99.",
    );
    data.mndaTermType = "continues";
    expect(validateNdaForm(data).mndaTermYears).toBeUndefined();
  });

  it("validates confidentiality years only when type is years", () => {
    const data = validData();
    data.confidentialityYears = "1.5";
    expect(validateNdaForm(data).confidentialityYears).toBe(
      "Informe um número inteiro entre 1 e 99.",
    );
    data.confidentialityType = "inPerpetuity";
    expect(validateNdaForm(data).confidentialityYears).toBeUndefined();
  });

  it("rejects years above 99", () => {
    const data = validData();
    data.mndaTermYears = "100";
    data.confidentialityYears = "100";
    const errors = validateNdaForm(data);
    expect(errors.mndaTermYears).toBe("Informe um número inteiro entre 1 e 99.");
    expect(errors.confidentialityYears).toBe("Informe um número inteiro entre 1 e 99.");
  });
});
