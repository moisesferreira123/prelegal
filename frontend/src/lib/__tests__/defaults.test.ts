import { describe, expect, it } from "vitest";
import { createDefaultNdaData } from "@/lib/nda-defaults";

describe("createDefaultNdaData", () => {
  it("uses today's date for the effective date and party dates", () => {
    const data = createDefaultNdaData("2026-12-18");
    expect(data.effectiveDate).toBe("2026-12-18");
    expect(data.party1.date).toBe("2026-12-18");
    expect(data.party2.date).toBe("2026-12-18");
  });

  it("defaults to a one-year term and one-year confidentiality period", () => {
    const data = createDefaultNdaData("2026-12-18");
    expect(data.mndaTermType).toBe("expires");
    expect(data.mndaTermYears).toBe("1");
    expect(data.confidentialityType).toBe("years");
    expect(data.confidentialityYears).toBe("1");
  });

  it("leaves text fields empty", () => {
    const data = createDefaultNdaData("2026-12-18");
    expect(data.purpose).toBe("");
    expect(data.governingLaw).toBe("");
    expect(data.jurisdiction).toBe("");
    expect(data.modifications).toBe("");
    expect(data.party1.signature).toBe("");
    expect(data.party2.noticeAddress).toBe("");
  });
});
