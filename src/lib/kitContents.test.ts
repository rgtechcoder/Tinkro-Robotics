import { describe, expect, it } from "vitest";
import { getKitContents } from "./kitContents";

describe("kit contents", () => {
  it("shows both admin-managed contents lists without duplicate items", () => {
    expect(
      getKitContents({
        kitContents: [" Arduino ", "Cable"],
        packageContents: ["Cable", "Sensors", ""],
      }),
    ).toEqual(["Arduino", "Cable", "Sensors"]);
  });

  it("shows package contents when kit contents are empty", () => {
    expect(
      getKitContents({ kitContents: [], packageContents: ["Motor"] }),
    ).toEqual(["Motor"]);
    expect(getKitContents({})).toEqual([]);
  });
});
