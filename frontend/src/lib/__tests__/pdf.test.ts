import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildNdaDocument } from "@/lib/document-model";
import { createDefaultNdaData } from "@/lib/nda-defaults";

const mocks = vi.hoisted(() => {
  const download = vi.fn().mockResolvedValue(undefined);
  const createPdf = vi.fn<(...args: unknown[]) => { download: typeof download }>(
    () => ({ download }),
  );
  const addVirtualFileSystem = vi.fn();
  const addFonts = vi.fn();
  return { download, createPdf, addVirtualFileSystem, addFonts };
});

vi.mock("pdfmake/build/pdfmake", () => ({
  default: {
    addVirtualFileSystem: mocks.addVirtualFileSystem,
    addFonts: mocks.addFonts,
    createPdf: mocks.createPdf,
  },
}));

vi.mock("pdfmake/build/vfs_fonts", () => ({
  default: { "Roboto-Regular.ttf": "stub" },
}));

import { downloadNdaPdf } from "@/lib/pdf";

describe("downloadNdaPdf", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generates the PDF definition and triggers the browser download", async () => {
    const model = buildNdaDocument(createDefaultNdaData("2026-12-18"));

    await downloadNdaPdf(model);

    expect(mocks.createPdf).toHaveBeenCalledTimes(1);
    const definition = mocks.createPdf.mock.calls[0][0] as {
      content: unknown;
    };
    expect(definition).toBeDefined();
    expect(JSON.stringify(definition.content)).toContain(
      "Mutual Non-Disclosure Agreement",
    );
    expect(mocks.download).toHaveBeenCalledWith("mutual-nda.pdf");
  });

  it("registers the virtual file system and fonts before creating PDFs", async () => {
    const model = buildNdaDocument(createDefaultNdaData("2026-12-18"));

    await downloadNdaPdf(model);

    expect(mocks.addVirtualFileSystem).toHaveBeenCalledWith({
      "Roboto-Regular.ttf": "stub",
    });
    expect(mocks.addFonts).toHaveBeenCalledWith({
      Roboto: {
        normal: "Roboto-Regular.ttf",
        bold: "Roboto-Medium.ttf",
        italics: "Roboto-Italic.ttf",
        bolditalics: "Roboto-MediumItalic.ttf",
      },
    });
  });
});
