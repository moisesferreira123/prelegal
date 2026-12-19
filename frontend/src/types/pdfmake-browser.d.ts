declare module "pdfmake/build/pdfmake" {
  import type { TDocumentDefinitions, TCreatedPdf } from "pdfmake/interfaces";

  interface BrowserPdfMake {
    addVirtualFileSystem(vfs: Record<string, string>): void;
    addFonts(fonts: Record<string, Record<string, string>>): void;
    createPdf(definition: TDocumentDefinitions): TCreatedPdf;
  }

  const pdfMake: BrowserPdfMake;
  export default pdfMake;
}

declare module "pdfmake/build/vfs_fonts" {
  const vfs: Record<string, string>;
  export default vfs;
}
