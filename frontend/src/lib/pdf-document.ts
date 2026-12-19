import type {
  Content,
  TableCell,
  TDocumentDefinitions,
} from "pdfmake/interfaces";
import type { NdaDocumentModel, NdaPartyDocument } from "@/lib/nda-types";

const PAGE_MARGINS = [56, 64, 56, 72] as const;

function label(text: string): Content {
  return { text, style: "label" };
}

function optionLine(checked: boolean, text: string): Content {
  return {
    text: `${checked ? "[x]" : "[ ]"} ${text}`,
    style: "option",
  };
}

function valueBlock(text: string): Content {
  return { text, style: "value" };
}

function partyColumn(partyNumber: 1 | 2, party: NdaPartyDocument): TableCell {
  return {
    stack: [
      { text: `Party ${partyNumber}`, style: "partyHeading" },
      { text: "Signature", style: "partyLabel" },
      { text: party.signature || " ", style: "partyValue" },
      { text: "Name", style: "partyLabel" },
      { text: party.printName || " ", style: "partyValue" },
      { text: "Title", style: "partyLabel" },
      { text: party.title || " ", style: "partyValue" },
      { text: "Company", style: "partyLabel" },
      { text: party.company || " ", style: "partyValue" },
      { text: "Notice Address", style: "partyLabel" },
      { text: party.noticeAddress || " ", style: "partyValue" },
      { text: "Date", style: "partyLabel" },
      { text: party.date || " ", style: "partyValue" },
    ],
  };
}

export function buildPdfDocDefinition(
  model: NdaDocumentModel,
): TDocumentDefinitions {
  const { coverPage, standardTerms } = model;

  const coverContent: Content[] = [
    { text: coverPage.heading, style: "title" },
    { text: "Cover Page", style: "subtitle" },
    { text: coverPage.intro, style: "body" },
    { text: coverPage.labels.purpose, style: "label" },
    valueBlock(model.purpose),
    { text: coverPage.labels.effectiveDate, style: "label" },
    valueBlock(model.effectiveDate),
    { text: coverPage.labels.mndaTerm, style: "label" },
    ...coverPage.mndaTermOptions.map((option) =>
      optionLine(option.checked, option.label),
    ),
    { text: coverPage.labels.confidentialityTerm, style: "label" },
    ...coverPage.confidentialityOptions.map((option) =>
      optionLine(option.checked, option.label),
    ),
    { text: coverPage.labels.governingLaw, style: "label" },
    valueBlock(model.governingLaw),
    { text: coverPage.labels.jurisdiction, style: "label" },
    valueBlock(model.jurisdiction),
    { text: coverPage.labels.modifications, style: "label" },
    valueBlock(model.modifications),
    { text: coverPage.signatureStatement, style: "body" },
    {
      table: {
        widths: ["*", "*"],
        body: [
          [partyColumn(1, model.parties[0]), partyColumn(2, model.parties[1])],
        ],
      },
      layout: "noBorders",
      margin: [0, 8, 0, 0] as [number, number, number, number],
    },
  ];

  const standardTermsContent: Content[] = [
    {
      text: `Common Paper Mutual Non-Disclosure Agreement Standard Terms Version ${standardTerms.version}`,
      style: "standardTermsTitle",
      pageBreak: "before",
    },
    { text: standardTerms.intro, style: "body" },
    ...standardTerms.sections.flatMap((section): Content[] => [
      {
        text: `${section.number}. ${section.heading}`,
        style: "sectionHeading",
      },
      { text: section.body, style: "body" },
    ]),
  ];

  return {
    pageSize: "LETTER",
    pageMargins: [PAGE_MARGINS[0], PAGE_MARGINS[1], PAGE_MARGINS[2], PAGE_MARGINS[3]],
    info: {
      title: model.title,
      subject: "Mutual Non-Disclosure Agreement",
      creator: "Prelegal",
    },
    defaultStyle: {
      font: "Roboto",
      fontSize: 10,
      lineHeight: 1.2,
    },
    footer: (currentPage: number, pageCount: number): Content => ({
      columns: [
        {
          text: model.footer,
          style: "footer",
          width: "*",
        },
        {
          text: `Page ${currentPage} of ${pageCount}`,
          style: "footer",
          alignment: "right",
          width: "auto",
        },
      ],
      margin: [PAGE_MARGINS[0], 16, PAGE_MARGINS[2], 0],
    }),
    styles: {
      title: { fontSize: 20, bold: true, margin: [0, 0, 0, 4] },
      subtitle: { fontSize: 12, bold: true, margin: [0, 0, 0, 12], color: "#444444" },
      standardTermsTitle: { fontSize: 16, bold: true, margin: [0, 0, 0, 12] },
      sectionHeading: { fontSize: 11, bold: true, margin: [0, 12, 0, 4] },
      label: { bold: true, margin: [0, 12, 0, 2] },
      value: { margin: [0, 0, 0, 4] },
      option: { margin: [12, 0, 0, 2] },
      body: { margin: [0, 0, 0, 6], alignment: "justify" },
      partyHeading: { bold: true, fontSize: 11, margin: [0, 0, 0, 6] },
      partyLabel: { fontSize: 7, bold: true, color: "#666666", margin: [0, 4, 0, 0] },
      partyValue: { fontSize: 10, margin: [0, 0, 0, 2] },
      footer: { fontSize: 7, color: "#666666" },
    },
    content: [...coverContent, ...standardTermsContent],
  };
}
