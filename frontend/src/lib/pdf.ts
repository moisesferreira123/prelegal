import type { NdaDocumentModel } from "@/lib/nda-types";
import { buildPdfDocDefinition } from "@/lib/pdf-document";

const PDF_FILE_NAME = "mutual-nda.pdf";

export async function downloadNdaPdf(model: NdaDocumentModel): Promise<void> {
  const [{ default: pdfMake }, { default: vfs }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);

  pdfMake.addVirtualFileSystem(vfs);
  pdfMake.addFonts({
    Roboto: {
      normal: "Roboto-Regular.ttf",
      bold: "Roboto-Medium.ttf",
      italics: "Roboto-Italic.ttf",
      bolditalics: "Roboto-MediumItalic.ttf",
    },
  });

  const definition = buildPdfDocDefinition(model);
  await pdfMake.createPdf(definition).download(PDF_FILE_NAME);
}
