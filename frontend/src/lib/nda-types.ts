export type MndaTermType = "expires" | "continues";

export type ConfidentialityType = "years" | "inPerpetuity";

export interface PartyFormData {
  signature: string;
  printName: string;
  title: string;
  company: string;
  noticeAddress: string;
  date: string;
}

export interface NdaFormData {
  purpose: string;
  effectiveDate: string;
  mndaTermType: MndaTermType;
  mndaTermYears: string;
  confidentialityType: ConfidentialityType;
  confidentialityYears: string;
  governingLaw: string;
  jurisdiction: string;
  modifications: string;
  party1: PartyFormData;
  party2: PartyFormData;
}

export type NdaFieldPath =
  | "purpose"
  | "effectiveDate"
  | "mndaTermYears"
  | "confidentialityYears"
  | "governingLaw"
  | "jurisdiction"
  | `party1.${keyof PartyFormData}`
  | `party2.${keyof PartyFormData}`;

export type NdaValidationErrors = Partial<Record<NdaFieldPath, string>>;

export interface NdaPartyDocument {
  signature: string;
  printName: string;
  title: string;
  company: string;
  noticeAddress: string;
  date: string;
}

export interface NdaDocumentModel {
  title: string;
  effectiveDate: string;
  purpose: string;
  mndaTerm: string;
  confidentialityTerm: string;
  governingLaw: string;
  jurisdiction: string;
  modifications: string;
  parties: [NdaPartyDocument, NdaPartyDocument];
  coverPage: {
    heading: string;
    intro: string;
    labels: {
      purpose: string;
      effectiveDate: string;
      mndaTerm: string;
      confidentialityTerm: string;
      governingLaw: string;
      jurisdiction: string;
      modifications: string;
    };
    mndaTermOptions: Array<{ label: string; checked: boolean }>;
    confidentialityOptions: Array<{ label: string; checked: boolean }>;
    signatureStatement: string;
  };
  standardTerms: {
    version: string;
    intro: string;
    sections: Array<{ number: string; heading: string; body: string }>;
  };
  footer: string;
}
