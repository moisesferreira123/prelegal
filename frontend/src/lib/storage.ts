import { createDefaultNdaData } from "@/lib/nda-defaults";
import type { NdaFormData, PartyFormData } from "@/lib/nda-types";

const STORAGE_KEY = "prelegal:mnda-draft";

const PARTY_KEYS: Array<keyof PartyFormData> = [
  "signature",
  "printName",
  "title",
  "company",
  "noticeAddress",
  "date",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  return typeof value === "string" ? value : null;
}

function mergeParty(
  raw: unknown,
  fallback: PartyFormData,
): PartyFormData | null {
  if (raw === undefined) return fallback;
  if (!isRecord(raw)) return null;
  const merged = { ...fallback };
  for (const key of PARTY_KEYS) {
    const value = raw[key];
    if (value === undefined) continue;
    if (typeof value !== "string") return null;
    merged[key] = value;
  }
  return merged;
}

const RECOGNIZED_TOP_LEVEL_KEYS = [
  "purpose",
  "effectiveDate",
  "mndaTermType",
  "mndaTermYears",
  "confidentialityType",
  "confidentialityYears",
  "governingLaw",
  "jurisdiction",
  "modifications",
  "party1",
  "party2",
] as const;

function mergeDraft(raw: unknown): NdaFormData | null {
  if (!isRecord(raw)) return null;
  const recognizedKeys = RECOGNIZED_TOP_LEVEL_KEYS.filter((key) => key in raw);
  if (recognizedKeys.length < 2) return null;

  const defaults = createDefaultNdaData();

  const mndaTermType = raw.mndaTermType ?? "expires";
  if (mndaTermType !== "expires" && mndaTermType !== "continues") return null;

  const confidentialityType = raw.confidentialityType ?? "years";
  if (confidentialityType !== "years" && confidentialityType !== "inPerpetuity") {
    return null;
  }

  const topLevelKeys = [
    "purpose",
    "effectiveDate",
    "mndaTermYears",
    "confidentialityYears",
    "governingLaw",
    "jurisdiction",
    "modifications",
  ] as const;

  const merged: NdaFormData = {
    ...defaults,
    mndaTermType,
    confidentialityType,
  };

  for (const key of topLevelKeys) {
    if (raw[key] === undefined) continue;
    const value = readString(raw, key);
    if (value === null) return null;
    merged[key] = value;
  }

  const party1 = mergeParty(raw.party1, defaults.party1);
  const party2 = mergeParty(raw.party2, defaults.party2);
  if (!party1 || !party2) return null;
  merged.party1 = party1;
  merged.party2 = party2;

  return merged;
}

export function loadNdaDraft(): NdaFormData | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    return mergeDraft(JSON.parse(stored));
  } catch {
    return null;
  }
}

export function saveNdaDraft(data: NdaFormData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage can be unavailable or full; drafts are best-effort.
  }
}

export function clearNdaDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
