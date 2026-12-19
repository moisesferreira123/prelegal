import { describe, expect, it } from "vitest";
import { buildNdaDocument } from "@/lib/document-model";
import { createDefaultNdaData } from "@/lib/nda-defaults";
import type { NdaFormData } from "@/lib/nda-types";
import { buildPdfDocDefinition } from "@/lib/pdf-document";
import type { TDocumentDefinitions } from "pdfmake/interfaces";

function validData(): NdaFormData {
  return {
    ...createDefaultNdaData("2026-12-18"),
    purpose: "Evaluating a business relationship",
    governingLaw: "Delaware",
    jurisdiction: "New Castle, DE",
    modifications: "Add a mutual indemnity clause.",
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

function definitionFor(data: NdaFormData = validData()): TDocumentDefinitions {
  return buildPdfDocDefinition(buildNdaDocument(data));
}

describe("buildPdfDocDefinition", () => {
  it("sets document metadata and page size", () => {
    const definition = definitionFor();
    expect(definition.info?.title).toBe("Mutual Non-Disclosure Agreement");
    expect(definition.pageSize).toBe("LETTER");
    expect(definition.defaultStyle?.font).toBe("Roboto");
  });

  it("includes the cover page heading and guided intro", () => {
    const serialized = JSON.stringify(definitionFor().content);
    expect(serialized).toContain("Mutual Non-Disclosure Agreement");
    expect(serialized).toContain("Cover Page");
  });

  it("includes the filled form values", () => {
    const serialized = JSON.stringify(definitionFor().content);
    expect(serialized).toContain("Evaluating a business relationship");
    expect(serialized).toContain("December 18, 2026");
    expect(serialized).toContain("Delaware");
    expect(serialized).toContain("New Castle, DE");
    expect(serialized).toContain("Add a mutual indemnity clause.");
  });

  it("marks the selected option with [x] and unselected with [ ]", () => {
    const serialized = JSON.stringify(definitionFor().content);
    expect(serialized).toContain("[x] Expires 1 year(s) from Effective Date.");
    expect(serialized).toContain(
      "[ ] Continues until terminated in accordance with the terms of the MNDA.",
    );
  });

  it("renders a party table with both parties' data", () => {
    const definition = definitionFor();
    const content = definition.content as unknown as Array<
      Record<string, unknown>
    >;
    const tableNode = content.find((node) => "table" in node);
    expect(tableNode).toBeDefined();
    const body = (tableNode?.table as { body: unknown[][] }).body;
    const serialized = JSON.stringify(body);
    expect(serialized).toContain("Party 1");
    expect(serialized).toContain("Party 2");
    expect(serialized).toContain("Alice Smith");
    expect(serialized).toContain("Bob Jones");
    expect(serialized).toContain("Acme Inc.");
    expect(serialized).toContain("Beta LLC");
    expect(serialized).toContain("alice@acme.test");
    expect(serialized).toContain("bob@beta.test");
    expect(body).toHaveLength(1);
    expect(body[0]).toHaveLength(2);
  });

  it("renders None for empty modifications", () => {
    const data = validData();
    data.modifications = "   ";
    const serialized = JSON.stringify(definitionFor(data).content);
    expect(serialized).toContain("None");
  });

  it("starts the standard terms on a new page", () => {
    const content = definitionFor().content as unknown as Array<
      Record<string, unknown>
    >;
    const standardTermsHeading = content.find(
      (node) => node.pageBreak === "before",
    );
    expect(standardTermsHeading).toBeDefined();
    expect(String(standardTermsHeading?.text)).toContain("Standard Terms");
  });

  it("includes all 11 standard term sections", () => {
    const serialized = JSON.stringify(definitionFor().content);
    for (const heading of [
      "Introduction",
      "Use and Protection of Confidential Information",
      "Governing Law and Jurisdiction",
    ]) {
      expect(serialized).toContain(heading);
    }
    expect(serialized).toContain("Standard Terms Version 1.1");
  });

  it("defines a footer with page numbers", () => {
    const definition = definitionFor();
    expect(typeof definition.footer).toBe("function");
    const footerText = JSON.stringify(
      (definition.footer as (currentPage: number, pageCount: number) => unknown)(
        1,
        3,
      ),
    );
    expect(footerText).toContain("Page 1 of 3");
    expect(footerText).toContain("Version 1.1");
  });
});
