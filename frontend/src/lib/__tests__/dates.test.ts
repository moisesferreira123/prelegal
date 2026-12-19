import { describe, expect, it } from "vitest";
import { addYearsClamped, formatUsDate, getTodayISO } from "@/lib/dates";

describe("formatUsDate", () => {
  it("formats an ISO date as an English long date", () => {
    expect(formatUsDate("2026-12-18")).toBe("December 18, 2026");
  });

  it("formats the first day of a month", () => {
    expect(formatUsDate("2027-01-01")).toBe("January 1, 2027");
  });
});

describe("addYearsClamped", () => {
  it("adds years to a regular date", () => {
    expect(addYearsClamped("2026-12-18", 2)).toBe("2028-12-18");
  });

  it("clamps February 29 to February 28 in a non-leap target year", () => {
    expect(addYearsClamped("2028-02-29", 1)).toBe("2029-02-28");
  });

  it("keeps February 29 when the target year is a leap year", () => {
    expect(addYearsClamped("2028-02-29", 4)).toBe("2032-02-29");
  });
});

describe("getTodayISO", () => {
  it("returns the local date in YYYY-MM-DD format", () => {
    expect(getTodayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
