import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { checkGeminiReady } from "@/lib/gemini.functions";
import { createFreeVoice } from "@/lib/free-voice";
import type { LiveEvent } from "./use-live-voice";

export function useFreeVoice(options: {
  getAccessToken: () => Promise<string>;
  onEvent: (event: LiveEvent) => void;
}) {
  const checkReady = useServerFn(checkGeminiReady);
  const latest = useRef(options);
  const ready = useRef(checkReady);
  const controller = useRef<ReturnType<typeof createFreeVoice> | null>(null);
  const [state, setState] = useState<{
    status: "idle" | "connecting" | "connected" | "closed";
    muted: boolean;
    error: string | null;
  }>({ status: "idle", muted: false, error: null });
  useEffect(() => {
    latest.current = options;
    ready.current = checkReady;
  });
  useEffect(
    () => () => {
      controller.current?.stop();
      controller.current = null;
    },
    [],
  );
  const start = useCallback(() => {
    if (controller.current) return;
    let sequence = 0;
    const voice = createFreeVoice({
      getAccessToken: () => latest.current.getAccessToken(),
      checkReady: async () => (await ready.current()).ready,
      onCaption: (role, text) => {
        sequence += 3000;
        latest.current.onEvent({
          type:
            role === "user" ? "session.input_transcript.delta" : "session.output_transcript.delta",
          delta: text,
          start_ms: sequence,
          end_ms: sequence,
        });
      },
      onState: (next) => {
        if (controller.current !== voice) return;
        setState(next);
        latest.current.onEvent({
          type: next.pending ? "app.delegation.pending" : "app.free.ready",
        });
        if (next.status === "closed") {
          controller.current = null;
          latest.current.onEvent({ type: "app.closed" });
        }
      },
    });
    controller.current = voice;
    void voice.start();
  }, []);
  const stop = useCallback(() => controller.current?.stop(), []);
  const setMuted = useCallback((value: boolean) => controller.current?.setMuted(value), []);
  const setSpeakerMuted = useCallback(
    (value: boolean) => controller.current?.setSpeakerMuted(value),
    [],
  );
  return { ...state, start, stop, setMuted, setSpeakerMuted };
}
