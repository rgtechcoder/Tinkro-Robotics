import { describe, expect, it } from "vitest";
import {
  editDistance,
  fuzzyMatchesText,
  fuzzyWordMatch,
  suggestCorrection,
} from "./fuzzy";

describe("fuzzy", () => {
  it("computes bounded edit distance", () => {
    expect(editDistance("arduino", "arduino", 2)).toBe(0);
    expect(editDistance("arduno", "arduino", 2)).toBe(1);
    expect(editDistance("arduion", "arduino", 2)).toBe(1);
    expect(editDistance("abc", "xyzxyz", 2)).toBeGreaterThan(2);
  });

  it("matches typos but not short or unrelated words", () => {
    expect(fuzzyWordMatch("arduno", "arduino")).toBe(true);
    expect(fuzzyWordMatch("sensr", "sensor")).toBe(true);
    expect(fuzzyWordMatch("cat", "car")).toBe(false);
    expect(fuzzyWordMatch("motor", "battery")).toBe(false);
  });

  it("matches all tokens against words", () => {
    const words = ["arduino", "uno", "board"];
    expect(fuzzyMatchesText(["arduno", "bord"], words)).toBe(true);
    expect(fuzzyMatchesText(["arduno", "drone"], words)).toBe(false);
  });

  it("suggests corrections", () => {
    const vocab = new Set(["arduino", "sensor", "motor"]);
    expect(suggestCorrection("arduno", vocab)).toBe("arduino");
    expect(suggestCorrection("zzzzzz", vocab)).toBeNull();
  });
});
