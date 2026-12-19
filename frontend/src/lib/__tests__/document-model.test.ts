import { describe, expect, it } from "vitest";
import { buildNdaDocument } from "@/lib/document-model";
import { createDefaultNdaData } from "@/lib/nda-defaults";
import type { NdaFormData } from "@/lib/nda-types";
import {
  fillStandardTerms,
  parseStandardTerms,
  replaceCoverpagePlaceholders,
} from "@/lib/template";
import { MUTUAL_NDA_STANDARD_TERMS } from "@/lib/templates.generated";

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

describe("parseStandardTerms", () => {
  it("parses the 11 numbered sections from the template", () => {
    const sections = parseStandardTerms(MUTUAL_NDA_STANDARD_TERMS);
    expect(sections).toHaveLength(11);
    expect(sections[0].number).toBe("1");
    expect(sections[0].heading).toBe("Introduction");
    expect(sections[0].body).toContain("This Mutual Non-Disclosure Agreement");
    expect(sections[8].heading).toBe("Governing Law and Jurisdiction");
  });

  it("strips markdown bold markers from section bodies", () => {
    const sections = parseStandardTerms(MUTUAL_NDA_STANDARD_TERMS);
    expect(sections[0].body).not.toContain("**");
  });
});

describe("replaceCoverpagePlaceholders", () => {
  it("replaces every coverpage link placeholder", () => {
    const result = replaceCoverpagePlaceholders(MUTUAL_NDA_STANDARD_TERMS, {
      Purpose: "Evaluating a partnership",
      "Effective Date": "December 18, 2026",
      "MNDA Term": "MNDA Term (1 year)",
      "Term of Confidentiality": "Term of Confidentiality (1 year)",
      "Governing Law": "Delaware",
      Jurisdiction: "New Castle, DE",
    });
    expect(result).not.toContain("coverpage_link");
    expect(result).toContain("Evaluating a partnership");
    expect(result).toContain("New Castle, DE");
    expect(result).toContain("December 18, 2026");
  });

  it("keeps the placeholder text when no value is provided", () => {
    const result = replaceCoverpagePlaceholders(MUTUAL_NDA_STANDARD_TERMS, {});
    expect(result).toContain("Purpose");
    expect(result).not.toContain("coverpage_link");
  });
});

describe("fillStandardTerms", () => {
  it("fills placeholder values in section bodies", () => {
    const sections = parseStandardTerms(
      fillStandardTerms(MUTUAL_NDA_STANDARD_TERMS, {
        Purpose: "Evaluating a partnership",
        "Effective Date": "December 18, 2026",
        "MNDA Term": "MNDA Term (1 year)",
        "Term of Confidentiality": "Term of Confidentiality (1 year)",
        "Governing Law": "Delaware",
        Jurisdiction: "New Castle, DE",
      }),
    );
    expect(sections[0].body).toContain("Evaluating a partnership");
    expect(sections[4].body).toContain("December 18, 2026");
    expect(sections[4].body).toContain("MNDA Term (1 year)");
    expect(sections[4].body).toContain("Term of Confidentiality (1 year)");
    expect(sections[8].body).toContain("Delaware");
    expect(sections[8].body).toContain("New Castle, DE");
  });
});

describe("buildNdaDocument", () => {
  it("builds the cover page with formatted dates and party data", () => {
    const model = buildNdaDocument(validData());
    expect(model.title).toBe("Mutual Non-Disclosure Agreement");
    expect(model.effectiveDate).toBe("December 18, 2026");
    expect(model.purpose).toBe("Evaluating a business relationship");
    expect(model.parties[0].signature).toBe("Alice");
    expect(model.parties[0].date).toBe("December 18, 2026");
    expect(model.parties[1].company).toBe("Beta LLC");
    expect(model.parties[1].noticeAddress).toBe("bob@beta.test");
  });

  it("marks the selected MNDA term option", () => {
    const model = buildNdaDocument(validData());
    expect(model.coverPage.mndaTermOptions).toEqual([
      { label: "Expires 1 year(s) from Effective Date.", checked: true },
      {
        label: "Continues until terminated in accordance with the terms of the MNDA.",
        checked: false,
      },
    ]);
  });

  it("marks the continues-until-terminated option and its placeholder", () => {
    const data = validData();
    data.mndaTermType = "continues";
    const model = buildNdaDocument(data);
    expect(model.coverPage.mndaTermOptions[0].checked).toBe(false);
    expect(model.coverPage.mndaTermOptions[1].checked).toBe(true);
    expect(model.standardTerms.sections[4].body).toContain(
      "continues until terminated in accordance with the terms of the MNDA",
    );
  });

  it("marks the selected confidentiality option", () => {
    const data = validData();
    data.confidentialityType = "inPerpetuity";
    const model = buildNdaDocument(data);
    expect(model.coverPage.confidentialityOptions).toEqual([
      {
        label:
          "1 year(s) from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.",
        checked: false,
      },
      { label: "In perpetuity.", checked: true },
    ]);
    expect(model.standardTerms.sections[4].body).toContain(
      "Term of Confidentiality (in perpetuity)",
    );
  });

  it("uses the configured year counts", () => {
    const data = validData();
    data.mndaTermYears = "3";
    data.confidentialityYears = "5";
    const model = buildNdaDocument(data);
    expect(model.coverPage.mndaTermOptions[0].label).toBe(
      "Expires 3 year(s) from Effective Date.",
    );
    expect(model.coverPage.confidentialityOptions[0].label).toContain(
      "5 year(s) from Effective Date",
    );
    expect(model.standardTerms.sections[4].body).toContain(
      "Term of Confidentiality (5 year(s) from the Effective Date",
    );
  });

  it("renders None when modifications are empty or whitespace", () => {
    const empty = buildNdaDocument(validData());
    expect(empty.modifications).toBe("None");
    const data = validData();
    data.modifications = "   ";
    expect(buildNdaDocument(data).modifications).toBe("None");
  });

  it("keeps provided modifications", () => {
    const data = validData();
    data.modifications = "Add a mutual indemnity clause.";
    expect(buildNdaDocument(data).modifications).toBe(
      "Add a mutual indemnity clause.",
    );
  });

  it("references Standard Terms version 1.1 in the cover page and footer", () => {
    const model = buildNdaDocument(validData());
    expect(model.coverPage.intro).toContain("Standard Terms Version 1.1");
    expect(model.standardTerms.version).toBe("1.1");
    expect(model.footer).toContain("Version 1.1");
  });

  it("fills cover page placeholders in the standard terms", () => {
    const model = buildNdaDocument(validData());
    const intro = model.standardTerms.sections[0].body;
    expect(intro).toContain("Evaluating a business relationship");
    expect(model.standardTerms.sections[4].body).toContain("December 18, 2026");
    const governing = model.standardTerms.sections[8].body;
    expect(governing).toContain("Delaware");
    expect(governing).toContain("New Castle, DE");
    expect(governing).not.toContain("coverpage_link");
  });

  it("falls back to bracketed placeholders for empty values in live preview", () => {
    const model = buildNdaDocument(createDefaultNdaData("2026-12-18"));
    expect(model.purpose).toBe("[Purpose]");
    expect(model.governingLaw).toBe("[Governing Law]");
    expect(model.jurisdiction).toBe("[Jurisdiction]");
    expect(model.parties[0].signature).toBe("");
    expect(model.footer.length).toBeGreaterThan(0);
  });

  it("keeps HTML-like characters as plain text in the document model", () => {
    const data = validData();
    data.purpose = "Review <b>confidential</b> & <script>alert(1)</script>";
    const model = buildNdaDocument(data);
    expect(model.purpose).toBe("Review <b>confidential</b> & <script>alert(1)</script>");
    expect(model.standardTerms.sections[0].body).toContain(
      "Review <b>confidential</b> & <script>alert(1)</script>",
    );
  });
});
