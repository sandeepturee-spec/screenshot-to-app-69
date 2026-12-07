import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createFreeVoice, type Recognition } from "../lib/free-voice";
import { speakOnDevice } from "../lib/device-speech";
vi.mock("../lib/device-speech", () => ({ speakOnDevice: vi.fn() }));
let recognizer: Recognition;
let creations = 0;
class FakeRecognition implements Recognition {
  lang = "";
  continuous = false;
  interimResults = false;
  onresult: Recognition["onresult"] = null;
  onerror: Recognition["onerror"] = null;
  onend: Recognition["onend"] = null;
  start = vi.fn();
  abort = vi.fn(() => this.onend?.());
  constructor() {
    recognizer = this;
    creations++;
  }
}
beforeEach(() => {
  vi.clearAllMocks();
  creations = 0;
  Object.defineProperty(window, "webkitSpeechRecognition", {
    value: FakeRecognition,
    configurable: true,
  });
  Object.defineProperty(window, "speechSynthesis", {
    value: { cancel: vi.fn() },
    configurable: true,
  });
});
afterEach(() => vi.unstubAllGlobals());
const flush = async () => {
  for (let i = 0; i < 15; i++) await Promise.resolve();
};
function setup(ready = true) {
  const onCaption = vi.fn();
  const onState = vi.fn();
  const voice = createFreeVoice({
    getAccessToken: async () => "test-session",
    checkReady: async () => ready,
    onCaption,
    onState,
  });
  return { voice, onCaption, onState };
}
function say(text: string) {
  recognizer.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: text } }] });
}
it("never starts microphone or AI when free key is missing", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  const { voice, onState } = setup(false);
  await voice.start();
  expect(onState).toHaveBeenLastCalledWith(expect.objectContaining({ status: "closed" }));
  expect(fetcher).not.toHaveBeenCalled();
  expect(creations).toBe(0);
});
it("uses Hindi recognition, reads replies and retains current-call context", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValue(new Response('{"type":"delta","text":"नमस्ते बाबू"}\n{"type":"done"}\n'));
  vi.stubGlobal("fetch", fetcher);
  const { voice, onCaption } = setup();
  await voice.start();
  expect(recognizer.lang).toBe("hi-IN");
  say("मेरा नाम बादल है");
  await flush();
  expect(onCaption).toHaveBeenCalledWith("assistant", "नमस्ते बाबू");
  const end = vi.mocked(speakOnDevice).mock.calls[0]?.[2];
  expect(end).toBeTypeOf("function");
  end?.();
  say("मेरा नाम क्या है?");
  await flush();
  const init = fetcher.mock.calls[1]?.[1];
  expect(JSON.parse(init.body).messages.map((m: { role: string }) => m.role)).toEqual([
    "user",
    "assistant",
    "user",
  ]);
  voice.stop();
});
it("quota rejection closes microphone and never retries", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValue(Response.json({ error: "free quota exhausted" }, { status: 429 }));
  vi.stubGlobal("fetch", fetcher);
  const { voice, onState } = setup();
  await voice.start();
  say("नमस्ते");
  await flush();
  expect(onState).toHaveBeenLastCalledWith(
    expect.objectContaining({ status: "closed", error: "free quota exhausted" }),
  );
  expect(recognizer.abort).toHaveBeenCalled();
  expect(fetcher).toHaveBeenCalledTimes(1);
});
it("stop aborts in-flight request and rejects late spoken replies", async () => {
  let resolve: ((response: Response) => void) | undefined;
  const fetcher = vi.fn<typeof fetch>(
    () =>
      new Promise<Response>((r) => {
        resolve = r;
      }),
  );
  vi.stubGlobal("fetch", fetcher);
  const { voice, onCaption } = setup();
  await voice.start();
  say("नमस्ते");
  await flush();
  voice.stop();
  resolve?.(new Response('{"type":"delta","text":"late"}\n{"type":"done"}\n'));
  await flush();
  expect(onCaption).not.toHaveBeenCalledWith("assistant", "late");
  expect(speakOnDevice).not.toHaveBeenCalled();
  const init = fetcher.mock.calls[0]?.[1] as RequestInit | undefined;
  expect(init?.signal?.aborted).toBe(true);
});
it("pagehide stops listening instead of claiming screen-off support", async () => {
  const { voice, onState } = setup();
  await voice.start();
  window.dispatchEvent(new Event("pagehide"));
  expect(recognizer.abort).toHaveBeenCalled();
  expect(onState).toHaveBeenLastCalledWith(expect.objectContaining({ status: "closed" }));
});
