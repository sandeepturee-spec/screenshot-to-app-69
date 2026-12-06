import { describe, expect, it } from "vitest";
import { aiPaymentMessage, voiceErrorMessage } from "@/lib/ai-errors";
describe("AI payment failure recovery", () => {
  it("identifies the reported payment failure instead of blaming the microphone", () => {
    expect(
      voiceErrorMessage(
        "AI Gateway rejected the request for payment reasons. Ask the workspace owner to review credits and pending generations.",
      ),
    ).toBe(aiPaymentMessage);
    expect(voiceErrorMessage("payment_required")).toBe(aiPaymentMessage);
  });
  it("preserves unrelated microphone errors", () => {
    expect(voiceErrorMessage("माइक्रोफ़ोन की अनुमति नहीं मिली।")).toBe(
      "माइक्रोफ़ोन की अनुमति नहीं मिली।",
    );
  });
});
