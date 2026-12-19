import { addYearsClamped, formatUsDate } from "@/lib/dates";
import type {
  NdaDocumentModel,
  NdaFormData,
  NdaPartyDocument,
} from "@/lib/nda-types";
import {
  fillStandardTerms,
  parseStandardTerms,
  type CoverpagePlaceholders,
} from "@/lib/template";
import {
  MUTUAL_NDA_STANDARD_TERMS,
  STANDARD_TERMS_VERSION,
} from "@/lib/templates.generated";

const COVERPAGE_VERSION_TEXT =
  "Common Paper Mutual NDA Standard Terms Version 1.0";

const FOOTER =
  "Common Paper Mutual Non-Disclosure Agreement (Cover Page Version 1.0; Standard Terms Version 1.1) free to use under CC BY 4.0.";

function orBracket(value: string, fallback: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : `[${fallback}]`;
}

function normalizeParty(
  party: NdaFormData["party1"],
): NdaPartyDocument {
  return {
    signature: party.signature.trim(),
    printName: party.printName.trim(),
    title: party.title.trim(),
    company: party.company.trim(),
    noticeAddress: party.noticeAddress.trim(),
    date: party.date.trim() ? formatUsDate(party.date.trim()) : "",
  };
}

export function buildNdaDocument(data: NdaFormData): NdaDocumentModel {
  const effectiveDateRaw = data.effectiveDate.trim();
  const effectiveDate = effectiveDateRaw
    ? formatUsDate(effectiveDateRaw)
    : "[Effective Date]";

  const purpose = orBracket(data.purpose, "Purpose");
  const governingLaw = orBracket(data.governingLaw, "Governing Law");
  const jurisdiction = orBracket(data.jurisdiction, "Jurisdiction");
  const modifications =
    data.modifications.trim().length > 0 ? data.modifications.trim() : "None";

  const mndaTermYears = data.mndaTermYears.trim() || "1";
  const confidentialityYears = data.confidentialityYears.trim() || "1";

  const mndaTermLabel =
    data.mndaTermType === "expires"
      ? `Expires ${mndaTermYears} year(s) from Effective Date.`
      : "Continues until terminated in accordance with the terms of the MNDA.";

  const confidentialityYearLabel = `${confidentialityYears} year(s) from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.`;

  const effectiveForMath = /^\d{4}-\d{2}-\d{2}$/.test(effectiveDateRaw)
    ? effectiveDateRaw
    : null;

  const expirationDate =
    data.mndaTermType === "expires" && effectiveForMath
      ? formatUsDate(
          addYearsClamped(effectiveForMath, Number.parseInt(mndaTermYears, 10) || 1),
        )
      : null;

  const mndaTermPhrase =
    data.mndaTermType === "expires"
      ? `MNDA Term (${mndaTermYears} year(s) from the Effective Date, expiring ${expirationDate ?? "upon expiration"})`
      : "MNDA Term (continues until terminated in accordance with the terms of the MNDA)";

  const confidentialityPhrase =
    data.confidentialityType === "years"
      ? `Term of Confidentiality (${confidentialityYears} year(s) from the Effective Date)`
      : "Term of Confidentiality (in perpetuity)";

  const replacements: CoverpagePlaceholders = {
    Purpose: purpose,
    "Effective Date": effectiveDate,
    "MNDA Term": mndaTermPhrase,
    "Term of Confidentiality": confidentialityPhrase,
    "Governing Law": governingLaw,
    Jurisdiction: jurisdiction,
  };

  const filledTerms = fillStandardTerms(
    MUTUAL_NDA_STANDARD_TERMS,
    replacements,
  );

  return {
    title: "Mutual Non-Disclosure Agreement",
    effectiveDate,
    purpose,
    mndaTerm: mndaTermLabel,
    confidentialityTerm:
      data.confidentialityType === "years"
        ? `In ${confidentialityYears} year(s) from Effective Date.`
        : "In perpetuity.",
    governingLaw,
    jurisdiction,
    modifications,
    parties: [normalizeParty(data.party1), normalizeParty(data.party2)],
    coverPage: {
      heading: "Mutual Non-Disclosure Agreement",
      intro: `This Mutual Non-Disclosure Agreement (the “MNDA”) consists of: (1) this Cover Page and (2) the Common Paper Mutual NDA Standard Terms Version ${STANDARD_TERMS_VERSION} identical to those posted at commonpaper.com/standards/mutual-nda/${STANDARD_TERMS_VERSION}. Any modifications of the Standard Terms should be made on this Cover Page, which will control over conflicts with the Standard Terms.`,
      labels: {
        purpose: "How Confidential Information may be used",
        effectiveDate: "Effective Date",
        mndaTerm: "The length of this MNDA",
        confidentialityTerm: "How long Confidential Information is protected",
        governingLaw: "Governing Law",
        jurisdiction: "Jurisdiction",
        modifications: "List any modifications to the MNDA",
      },
      mndaTermOptions: [
        {
          label: `Expires ${mndaTermYears} year(s) from Effective Date.`,
          checked: data.mndaTermType === "expires",
        },
        {
          label:
            "Continues until terminated in accordance with the terms of the MNDA.",
          checked: data.mndaTermType === "continues",
        },
      ],
      confidentialityOptions: [
        {
          label: confidentialityYearLabel,
          checked: data.confidentialityType === "years",
        },
        {
          label: "In perpetuity.",
          checked: data.confidentialityType === "inPerpetuity",
        },
      ],
      signatureStatement:
        "By signing this Cover Page, each party agrees to enter into this MNDA as of the Effective Date.",
    },
    standardTerms: {
      version: STANDARD_TERMS_VERSION,
      intro:
        "Standard Terms. This Mutual Non-Disclosure Agreement incorporates the Common Paper Mutual NDA Standard Terms.",
      sections: parseStandardTerms(filledTerms),
    },
    footer: FOOTER,
  };
}

export { COVERPAGE_VERSION_TEXT };
