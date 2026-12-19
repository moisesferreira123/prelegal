import { getTodayISO } from "@/lib/dates";
import type { NdaFormData } from "@/lib/nda-types";

export function createDefaultNdaData(today: string = getTodayISO()): NdaFormData {
  return {
    purpose: "",
    effectiveDate: today,
    mndaTermType: "expires",
    mndaTermYears: "1",
    confidentialityType: "years",
    confidentialityYears: "1",
    governingLaw: "",
    jurisdiction: "",
    modifications: "",
    party1: {
      signature: "",
      printName: "",
      title: "",
      company: "",
      noticeAddress: "",
      date: today,
    },
    party2: {
      signature: "",
      printName: "",
      title: "",
      company: "",
      noticeAddress: "",
      date: today,
    },
  };
}
