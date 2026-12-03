import { afterEach, describe, expect, it, vi } from "vitest";
import { speakOnDevice } from "@/lib/device-speech";

afterEach(() => vi.unstubAllGlobals());
describe("Android text-to-speech", () => {
  it("reads Hindi text with an available Hindi voice only after an explicit action", () => {
    const voice = { lang: "hi-IN" };
    const speak = vi.fn();
    const cancel = vi.fn();
    class Utterance {
      constructor(public text: string) {}
      lang = "";
      voice: unknown;
      onerror: unknown;
      onend: unknown;
    }
    vi.stubGlobal("SpeechSynthesisUtterance", Utterance);
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: { cancel, speak, getVoices: () => [voice] },
    });
    expect(speak).not.toHaveBeenCalled();
    speakOnDevice("नमस्ते! मैं BK Riya हूँ।", vi.fn(), vi.fn());
    const utterance: Utterance | undefined = speak.mock.calls[0]?.[0];
    expect(utterance?.text).toBe("नमस्ते! मैं BK Riya हूँ।");
    expect(utterance?.lang).toBe("hi-IN");
    expect(utterance?.voice).toBe(voice);
    expect(cancel).toHaveBeenCalledTimes(1);
  });
  it("reports unsupported speech instead of claiming successful audio", () => {
    Reflect.deleteProperty(window, "speechSynthesis");
    const error = vi.fn();
    speakOnDevice("Hello", error, vi.fn());
    expect(error).toHaveBeenCalledTimes(1);
  });
});
