import { describe, expect, it } from "vitest";
import { validateKitManualFile } from "./kitManualUpload";

function file(name: string, type: string, size: number): File {
  return { name, type, size } as File;
}

describe("kit manual upload", () => {
  it("accepts PDFs up to the 15 MB storage limit", () => {
    expect(
      validateKitManualFile(
        file("kit.pdf", "application/pdf", 15 * 1024 * 1024),
      ).ok,
    ).toBe(true);
    expect(
      validateKitManualFile(
        file("kit.pdf", "application/pdf", 15 * 1024 * 1024 + 1),
      ).ok,
    ).toBe(false);
  });

  it("rejects images and mismatched or unsafe filenames", () => {
    expect(validateKitManualFile(file("kit.png", "image/png", 100)).ok).toBe(
      false,
    );
    expect(validateKitManualFile(file("kit.pdf", "image/png", 100)).ok).toBe(
      false,
    );
    expect(
      validateKitManualFile(file("kit.js.pdf", "application/pdf", 100)).ok,
    ).toBe(false);
  });
});
