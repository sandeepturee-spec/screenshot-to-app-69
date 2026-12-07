import { speakOnDevice } from "./device-speech";

export type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((event: {
        resultIndex: number;
        results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};
type VoiceWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
export function createFreeVoice(options: {
  getAccessToken: () => Promise<string>;
  checkReady: () => Promise<boolean>;
  onCaption: (role: "user" | "assistant", text: string) => void;
  onState: (state: {
    status: "connecting" | "connected" | "closed";
    muted: boolean;
    error: string | null;
    pending: boolean;
  }) => void;
}) {
  let closed = false;
  let recognition: Recognition | undefined;
  let listening = false;
  let busy = false;
  let muted = false;
  let speakerMuted = false;
  let request: AbortController | undefined;
  const history: { role: "user" | "assistant"; parts: { type: "text"; text: string }[] }[] = [];
  const report = (error: string | null = null) =>
    options.onState({
      status: closed ? "closed" : "connected",
      muted: muted || !listening,
      error,
      pending: busy,
    });
  function silence() {
    listening = false;
    recognition?.abort();
  }
  function stop(error: string | null = null) {
    if (closed) return;
    closed = true;
    busy = false;
    silence();
    request?.abort();
    window.speechSynthesis?.cancel();
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", onPageHide);
    report(error);
  }
  function onVisibility() {
    if (document.hidden) stop();
  }
  function onPageHide() {
    stop();
  }
  function listen() {
    if (closed || muted || busy || listening || !recognition) return;
    try {
      recognition.start();
      listening = true;
      report();
    } catch {
      stop("माइक्रोफ़ोन शुरू नहीं हुआ। Chrome में अनुमति जाँचकर फिर कोशिश करें।");
    }
  }
  function resume() {
    if (closed) return;
    busy = false;
    listen();
    report();
  }
  async function answer(text: string) {
    if (closed || busy || muted || !text.trim()) return;
    busy = true;
    silence();
    options.onCaption("user", text);
    history.push({ role: "user", parts: [{ type: "text", text }] });
    report();
    request = new AbortController();
    try {
      const token = await options.getAccessToken();
      if (closed) return;
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ messages: history.slice(-100) }),
        signal: request.signal,
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "रिया का जवाब नहीं मिला। फिर कोशिश करें।");
      }
      let reply = "";
      let done = false;
      for (const line of (await response.text()).split("\n")) {
        if (!line.trim()) continue;
        const event = JSON.parse(line) as { type: string; text?: string; error?: string };
        if (event.type === "error") throw new Error(event.error ?? "जवाब अधूरा है।");
        if (event.type === "delta") reply += event.text ?? "";
        if (event.type === "done") done = true;
      }
      if (closed) return;
      if (!done || !reply.trim()) throw new Error("रिया का पूरा जवाब नहीं मिला।");
      history.push({ role: "assistant", parts: [{ type: "text", text: reply }] });
      options.onCaption("assistant", reply);
      if (speakerMuted) resume();
      else
        speakOnDevice(
          reply,
          () => {
            if (closed) return;
            busy = false;
            report("फ़ोन की आवाज़ नहीं चल सकी। जवाब नीचे पढ़ें; माइक दबाकर आगे बोलें।");
          },
          resume,
        );
    } catch (error) {
      if (!closed)
        stop(error instanceof Error ? error.message : "वॉइस उत्तर नहीं मिला। इंटरनेट जाँचें।");
    }
  }
  async function start() {
    options.onState({ status: "connecting", muted: false, error: null, pending: false });
    try {
      await options.getAccessToken();
      if (closed) return;
      if (!(await options.checkReady()))
        throw new Error(
          "Gemini की मुफ्त API कुंजी अभी नहीं जोड़ी गई है। खाते के मालिक को कुंजी सुरक्षित रूप से जोड़नी होगी।",
        );
      if (closed) return;
      const host = window as VoiceWindow;
      const Constructor = host.SpeechRecognition ?? host.webkitSpeechRecognition;
      if (!Constructor)
        throw new Error(
          "इस ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है। Android Chrome में खोलें या टेक्स्ट चैट करें।",
        );
      recognition = new Constructor();
      recognition.lang = "hi-IN";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result?.isFinal) {
            void answer(result[0].transcript);
            break;
          }
        }
      };
      recognition.onerror = (event) => {
        if (closed || event.error === "aborted") return;
        stop(
          event.error === "not-allowed" || event.error === "service-not-allowed"
            ? "माइक्रोफ़ोन की अनुमति नहीं मिली। Chrome की साइट सेटिंग्स में अनुमति दें।"
            : "आवाज़ पहचान बंद हुई। इंटरनेट जाँचकर फिर कोशिश करें।",
        );
      };
      recognition.onend = () => {
        listening = false;
        if (!closed) report();
      };
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("pagehide", onPageHide);
      listen();
    } catch (error) {
      if (!closed) stop(error instanceof Error ? error.message : "वॉइस शुरू नहीं हुई।");
    }
  }
  function setMuted(value: boolean) {
    muted = value;
    if (value) silence();
    else listen();
    report();
  }
  function setSpeakerMuted(value: boolean) {
    speakerMuted = value;
    if (value && busy && !request?.signal.aborted) {
      window.speechSynthesis?.cancel();
      // Only resume after the reply has arrived, never while inference is pending.
      if (history.at(-1)?.role === "assistant") resume();
    }
  }
  return { start, stop, setMuted, setSpeakerMuted };
}
