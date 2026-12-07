import { describe, expect, it } from "vitest";
import {
  getManualDownloadUrl,
  getYouTubeWatchUrl,
} from "./kitResources";

describe("DIY project kit resources", () => {
  it("builds safe YouTube watch links for supported URL formats", () => {
    const expected = "https://www.youtube.com/watch?v=abcdefghijk";
    expect(getYouTubeWatchUrl("https://youtu.be/abcdefghijk?t=3")).toBe(
      expected,
    );
    expect(getYouTubeWatchUrl("youtube.com/watch?v=abcdefghijk")).toBe(
      expected,
    );
    expect(
      getYouTubeWatchUrl("https://www.youtube.com/shorts/abcdefghijk"),
    ).toBe(expected);
    expect(
      getYouTubeWatchUrl("https://www.youtube.com/embed/abcdefghijk"),
    ).toBe(expected);
    expect(
      getYouTubeWatchUrl(
        "https://youtube.com.evil.example/watch?v=abcdefghijk",
      ),
    ).toBeNull();
    expect(getYouTubeWatchUrl("javascript:alert(1)")).toBeNull();
    expect(
      getYouTubeWatchUrl("https://youtube.com/channel/abcdefghijk"),
    ).toBeNull();
  });

  it("only exposes Firebase Storage HTTPS manual URLs", () => {
    expect(
      getManualDownloadUrl(
        "https://firebasestorage.googleapis.com/v0/b/example/o/manual.pdf?alt=media",
      ),
    ).toBeTruthy();
    expect(getManualDownloadUrl("javascript:alert(1)")).toBeNull();
    expect(
      getManualDownloadUrl(
        "https://firebasestorage.googleapis.com.evil.example/manual.pdf",
      ),
    ).toBeNull();
  });
});
