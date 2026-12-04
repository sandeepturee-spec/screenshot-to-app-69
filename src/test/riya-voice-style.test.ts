import { describe, expect, it } from "vitest";
import { pickSweetVoice } from "@/lib/device-speech";
import { assistantInstructions } from "@/lib/riya-rules";
describe("Riya voice and personality", () => {
  it("prefers a female Hindi voice over a male one", () => {
    const v = pickSweetVoice(
      [
        { lang: "hi-IN", name: "Hindi Male" },
        { lang: "hi-IN", name: "Swara Female" },
        { lang: "en-US", name: "Samantha Female" },
      ],
      "hi-IN",
    );
    expect(v?.name).toBe("Swara Female");
  });
  it("uses cute expressions only occasionally", () => {
    expect(assistantInstructions).toContain("अरे बाबू");
    expect(assistantInstructions).toContain("हर वाक्य में नहीं");
  });
});
