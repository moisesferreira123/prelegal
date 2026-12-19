// @vitest-environment node
import { describe, expect, it } from "vitest";
import { buildNdaDocument } from "@/lib/document-model";
import { createDefaultNdaData } from "@/lib/nda-defaults";
import { buildPdfDocDefinition } from "@/lib/pdf-document";
import pdfMake from "pdfmake/build/pdfmake";
import vfs from "pdfmake/build/vfs_fonts";

describe("pdfmake smoke", () => {
  it("renders a real PDF buffer from the document definition", async () => {
    pdfMake.addVirtualFileSystem(vfs);
    pdfMake.addFonts({
      Roboto: {
        normal: "Roboto-Regular.ttf",
        bold: "Roboto-Medium.ttf",
        italics: "Roboto-Italic.ttf",
        bolditalics: "Roboto-MediumItalic.ttf",
      },
    });
    const data = { ...createDefaultNdaData("2026-12-18"), purpose: "Testing", governingLaw: "Delaware", jurisdiction: "New Castle, DE" };
    const buffer = await pdfMake.createPdf(buildPdfDocDefinition(buildNdaDocument(data))).getBuffer();
    expect(buffer.subarray(0, 5).toString()).toBe("%PDF-");
    expect(buffer.length).toBeGreaterThan(10000);
  });
});
