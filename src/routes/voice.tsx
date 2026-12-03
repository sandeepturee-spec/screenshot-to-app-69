import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  VolumeX,
  Play,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { useSession } from "@/components/session-provider";
import { RiyaOrb } from "@/components/riya-orb";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/section-heading";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/voice")({
  head: () =>
    pageHead(
      "रिया की आवाज़",
      "रिया AI से हिंदी और अंग्रेज़ी में आवाज़ से बात करें। माइक्रोफ़ोन और बोलने का नियंत्रण आपके हाथ में।",
    ),
  component: VoicePage,
});
type Caption = { role: "user" | "assistant"; text: string; start: number; end: number };
function VoicePage() {
  const { user } = useSession();
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [seconds, setSeconds] = useState<number | null>(null);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [pending, setPending] = useState(false);
  const captionsRef = useRef<Caption[]>([]);
  const onEvent = useCallback((event: LiveEvent) => {
    if (event.type === "gateway.session.created") setSeconds(15);
    if (typeof event.usage?.seconds === "number") setSeconds(Math.max(15, event.usage.seconds));
    if (event.type === "app.delegation.pending") setPending(true);
    if (
      event.type === "app.study_schedule.plan" ||
      event.type === "session.output_transcript.delta" ||
      event.type === "app.error" ||
      event.type === "app.stopping" ||
      event.type === "app.closed"
    )
      setPending(false);
    if (
      (event.type === "session.input_transcript.delta" ||
        event.type === "session.output_transcript.delta") &&
      typeof event["delta"] === "string"
    ) {
      const role = event.type === "session.input_transcript.delta" ? "user" : "assistant";
      const start = typeof event["start_ms"] === "number" ? event["start_ms"] : 0;
      const end = typeof event["end_ms"] === "number" ? event["end_ms"] : start;
      const next = [...captionsRef.current];
      const reverseIndex = [...next]
        .reverse()
        .findIndex((c) => c.role === role && start <= c.end + 1600 && end >= c.start);
      const match = reverseIndex < 0 ? -1 : next.length - reverseIndex - 1;
      const previous = next[match];
      if (previous)
        next[match] = {
          ...previous,
          text: previous.text + event["delta"],
          end: Math.max(previous.end, end),
        };
      else next.push({ role, text: event["delta"], start, end });
      next.sort((a, b) => a.start - b.start);
      captionsRef.current = next;
      setCaptions(next);
      try {
        localStorage.setItem("bk-riya-voice-history", JSON.stringify(next));
      } catch {
        /* captions remain visible when storage is unavailable */
      }
    }
  }, []);
  const getAccessToken = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) throw new Error("आवाज़ से बात करने के लिए लॉगिन करें।");
    return session.access_token;
  }, []);
  const call = useLiveVoice({ getAccessToken, onEvent });
  useEffect(() => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem("bk-riya-voice-history") ?? "[]");
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(
          (c): c is Caption =>
            c &&
            typeof c === "object" &&
            typeof c.text === "string" &&
            (c.role === "user" || c.role === "assistant"),
        );
        captionsRef.current = valid;
        setCaptions(valid);
      }
    } catch {
      /* no previous history */
    }
    void supabase
      .from("assistant_settings")
      .select("spoken_replies")
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSpeakerMuted(!data.spoken_replies);
      });
  }, []);
  const canStart = call.status === "idle" || call.status === "closed";
  const labels = {
    idle: "जब चाहें, मैं यहाँ हूँ",
    connecting: "माइक्रोफ़ोन और कॉल जोड़ रहे हैं…",
    connected: "बातचीत जारी है",
    stopping: "कॉल बंद हो रही है…",
    closed: "कॉल समाप्त",
  };
  return (
    <>
      <SectionHeading title="रिया से बात करें।" subtitle="एक आवाज़। आपका अपना AI साथी।" />
      <section className="voice-stage mx-auto max-w-xl text-center">
        <RiyaOrb />
        <h2 className="mt-5 text-xl">
          {call.status === "closed" && call.error ? "कॉल नहीं जुड़ सकी" : labels[call.status]}
        </h2>
        <p className="mb-6 mt-3 text-xs text-muted-foreground">हिंदी · English · Hinglish</p>
        <audio
          ref={call.audioRef}
          controls
          playsInline
          muted={speakerMuted}
          className="mx-auto mb-5 h-10 w-full max-w-xs"
        />
        {!user ? (
          <Button asChild variant="neon">
            <Link to="/auth">बात करने के लिए लॉगिन करें</Link>
          </Button>
        ) : (
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              variant="neon"
              size="lg"
              disabled={!canStart}
              onClick={() => {
                captionsRef.current = [];
                setCaptions([]);
                setSeconds(null);
                call.start();
              }}
            >
              {call.error && canStart ? <RotateCcw /> : <Mic />}{" "}
              {call.error && canStart ? "फिर कोशिश करें" : "बातचीत शुरू करें"}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-11"
              title={call.muted ? "माइक चालू करें" : "माइक म्यूट करें"}
              aria-label={call.muted ? "माइक चालू करें" : "माइक म्यूट करें"}
              disabled={call.status !== "connected"}
              onClick={() => call.setMuted(!call.muted)}
            >
              {call.muted ? <MicOff /> : <Mic />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-11"
              title={speakerMuted ? "आवाज़ चालू करें" : "बोलना रोकें"}
              aria-label={speakerMuted ? "आवाज़ चालू करें" : "बोलना रोकें"}
              onClick={() => {
                setSpeakerMuted(!speakerMuted);
                if (speakerMuted) call.resumePlayback();
              }}
            >
              {speakerMuted ? <VolumeX /> : <Volume2 />}
            </Button>
            <Button
              variant="destructive"
              size="icon"
              className="size-11"
              title="कॉल समाप्त करें"
              aria-label="कॉल समाप्त करें"
              disabled={canStart || call.status === "stopping"}
              onClick={call.stop}
            >
              <PhoneOff />
            </Button>
          </div>
        )}
        {call.playbackBlocked && (
          <Button variant="outline" className="mt-4" onClick={call.resumePlayback}>
            <Play /> रिया की आवाज़ सुनें
          </Button>
        )}
        {call.error && (
          <p role="alert" className="mt-5 text-sm leading-6 text-amber">
            {call.error}
          </p>
        )}
        {pending && (
          <p role="status" className="mt-4 text-xs text-primary">
            रिया आपके सवाल पर काम कर रही है…
          </p>
        )}
        <p className="mt-6 flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
          <ShieldCheck className="size-3" /> अनुमति मिलने पर ही माइक्रोफ़ोन चालू होगा
        </p>
        {seconds !== null && (
          <p className="mt-3 text-[10px] text-muted-foreground">
            वॉइस उपयोग: {seconds.toFixed(0)} सेकंड · कॉल शुरू होने पर न्यूनतम 15 सेकंड शुल्क
            {call.finalized === false ? " · अंतिम उपयोग की पुष्टि नहीं मिली" : ""}
          </p>
        )}
      </section>
      {captions.length > 0 && (
        <section className="mx-auto mt-8 max-w-xl border-t border-border pt-5">
          <h2 className="mb-4 text-sm">बातचीत का इतिहास</h2>
          {captions.map((c, i) => (
            <div className="line-item" key={`${c.role}-${c.start}-${i}`}>
              <span className={`text-[10px] ${c.role === "user" ? "text-cyan" : "text-primary"}`}>
                {c.role === "user" ? "आप" : "रिया"}
              </span>
              <p className="mt-2 text-sm leading-7">{c.text}</p>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
