import { describe, expect, it } from "vitest";
import { formatDisplayPrice, isValidPhone, matchesBudget } from "@/lib/properties";

describe("property price display", () => {
  it("formats crore, lakh and empty prices", () => {
    expect(formatDisplayPrice("2.5 crore")).toBe("₹2.5 Cr");
    expect(formatDisplayPrice("₹ 85 lakh")).toBe("₹85 Lac");
    expect(formatDisplayPrice("")).toBe("Price on request");
  });
});

describe("budget filter", () => {
  it("keeps prices inside the chosen range only", () => {
    expect(matchesBudget("₹1.2 Cr", "1-1.5")).toBe(true);
    expect(matchesBudget("₹1.5 Cr", "1-1.5")).toBe(false);
    expect(matchesBudget("₹85 Lac", "1-1.5")).toBe(false);
    expect(matchesBudget("₹6 Cr", "5+")).toBe(true);
    expect(matchesBudget("₹6 Cr", "All")).toBe(true);
  });
});

describe("enquiry phone number", () => {
  it("accepts exactly 10 digits", () => {
    expect(isValidPhone("9769017399")).toBe(true);
    expect(isValidPhone("97690173")).toBe(false);
    expect(isValidPhone("+919769017399")).toBe(false);
  });
});
