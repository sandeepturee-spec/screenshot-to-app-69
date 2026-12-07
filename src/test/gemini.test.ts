import { afterEach, describe, expect, it, vi } from "vitest";
import { geminiReply } from "../lib/gemini.server";

const options = () => ({
  key: "test-only-not-a-credential",
  instructions: "Approved memory: name Badal",
  messages: [
    { role: "user" as const, text: "नमस्ते" },
    { role: "assistant" as const, text: "सुनो" },
    { role: "user" as const, text: "मेरा नाम?" },
  ],
  signal: new AbortController().signal,
});
afterEach(() => vi.unstubAllGlobals());
describe("approved Gemini alternative", () => {
  it("does not call any provider without a key", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    await expect(geminiReply({ ...options(), key: undefined })).rejects.toMatchObject({
      status: 503,
    });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("keeps conversation roles and approved context with the selected free-tier model", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        Response.json({
          candidates: [{ content: { parts: [{ text: "Badal" }] }, finishReason: "STOP" }],
        }),
      );
    vi.stubGlobal("fetch", fetcher);
    expect(await geminiReply(options())).toBe("Badal");
    const [url, init] = fetcher.mock.calls[0] ?? [];
    expect(url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent",
    );
    const body = JSON.parse(init.body);
    expect(body.contents.map((m: { role: string }) => m.role)).toEqual(["user", "model", "user"]);
    expect(body.systemInstruction.parts[0].text).toBe("Approved memory: name Badal");
  });
  it("stops at free quota without retry or paid fallback", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("", { status: 429 }));
    vi.stubGlobal("fetch", fetcher);
    await expect(geminiReply(options())).rejects.toMatchObject({ status: 429 });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("preserves payment HTTP 402 without fallback", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("", { status: 402 }));
    vi.stubGlobal("fetch", fetcher);
    await expect(geminiReply(options())).rejects.toMatchObject({ status: 402 });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("does not report truncated answers as successful", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({
            candidates: [{ content: { parts: [{ text: "अधूरा" }] }, finishReason: "MAX_TOKENS" }],
          }),
        ),
    );
    await expect(geminiReply(options())).rejects.toMatchObject({ status: 503 });
  });
});
