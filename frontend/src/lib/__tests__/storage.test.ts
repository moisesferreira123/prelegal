import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultNdaData } from "@/lib/nda-defaults";
import type { NdaFormData } from "@/lib/nda-types";
import { clearNdaDraft, loadNdaDraft, saveNdaDraft } from "@/lib/storage";

const STORAGE_KEY = "prelegal:mnda-draft";

function validData(): NdaFormData {
  return {
    ...createDefaultNdaData("2026-12-18"),
    purpose: "Evaluating a partnership",
    governingLaw: "Delaware",
    jurisdiction: "New Castle, DE",
    modifications: "None requested",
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

describe("storage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("round-trips a saved draft", () => {
    const data = validData();
    saveNdaDraft(data);
    expect(loadNdaDraft()).toEqual(data);
    expect(localStorage.getItem(STORAGE_KEY)).toContain("Evaluating a partnership");
  });

  it("returns null when no draft exists", () => {
    expect(loadNdaDraft()).toBeNull();
  });

  it("returns null for corrupted JSON", () => {
    localStorage.setItem(STORAGE_KEY, "{not valid json");
    expect(loadNdaDraft()).toBeNull();
  });

  it("returns null for a partial or wrong-shaped draft", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ purpose: "Only purpose" }));
    expect(loadNdaDraft()).toBeNull();
  });

  it("merges a valid draft with defaults for missing newly added keys", () => {
    const stored = { purpose: "Stored purpose", effectiveDate: "2027-01-05" };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    const loaded = loadNdaDraft();
    expect(loaded?.purpose).toBe("Stored purpose");
    expect(loaded?.effectiveDate).toBe("2027-01-05");
    expect(loaded?.mndaTermType).toBe("expires");
    expect(loaded?.party1.signature).toBe("");
  });

  it("does not throw and returns null when localStorage read fails", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage unavailable");
    });
    expect(loadNdaDraft()).toBeNull();
  });

  it("does not throw when localStorage write fails", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });
    expect(() => saveNdaDraft(validData())).not.toThrow();
  });

  it("clears the draft", () => {
    saveNdaDraft(validData());
    clearNdaDraft();
    expect(loadNdaDraft()).toBeNull();
  });
});
