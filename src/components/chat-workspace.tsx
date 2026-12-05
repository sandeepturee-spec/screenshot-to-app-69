import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { UIMessage, ChatStatus } from "ai";
import {
  Plus,
  Trash2,
  MessageCircle,
  Volume2,
  Copy,
  ShieldCheck,
  Square,
  Brain,
} from "lucide-react";
import { toast } from "sonner";
import { speakOnDevice } from "@/lib/device-speech";
import { supabase } from "@/integrations/supabase/client";
import {
  readThreads,
  createThread,
  saveThreads,
  saveThread,
  textOf,
  type Thread,
} from "@/lib/chat-storage";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "./ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
  MessageActions,
  MessageAction,
} from "./ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "./ai-elements/prompt-input";
import { Shimmer } from "./ai-elements/shimmer";
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput } from "./ai-elements/tool";
import { Button } from "./ui/button";
import { RiyaOrb } from "./riya-orb";
import { useSession } from "./session-provider";
import { MemoryEditor } from "./memory-editor";
export function ChatWorkspace({
  threadId,
  initialPrompt = "",
}: {
  threadId?: string;
  initialPrompt?: string;
}) {
  const [threads, setThreads] = useState(readThreads);
  const navigate = useNavigate();
  const active = threads.find((t) => t.id === threadId);
  function refresh() {
    setThreads(readThreads());
  }
  async function newThread() {
    try {
      const t = createThread();
      refresh();
      await navigate({ to: "/chat/$threadId", params: { threadId: t.id } });
    } catch {
      toast.error("ब्राउज़र में बातचीत नहीं बच सकी। स्टोरेज अनुमति जाँचें।");
    }
  }
  return (
    <div className="chat-layout">
      <aside className="chat-thread-list">
        <Button className="mb-4 h-10 w-full" variant="outline" onClick={() => void newThread()}>
          <Plus /> नई बातचीत
        </Button>
        <div className="flex flex-col gap-1">
          {threads.map((t) => (
            <div
              key={t.id}
              className={`flex min-w-0 items-center rounded-md ${t.id === threadId ? "bg-accent" : "hover:bg-muted"}`}
            >
              <Link
                to="/chat/$threadId"
                params={{ threadId: t.id }}
                className="flex min-w-0 flex-1 items-center gap-2 p-2 text-[11px]"
              >
                <MessageCircle className="size-3 shrink-0" />
                <span className="truncate">{t.title}</span>
              </Link>
              <Button
                variant="ghost"
                size="icon-sm"
                title="बातचीत हटाएँ"
                aria-label={`${t.title} बातचीत हटाएँ`}
                onClick={async () => {
                  if (!window.confirm("इस बातचीत को हमेशा के लिए हटाएँ?")) return;
                  try {
                    saveThreads(readThreads().filter((x) => x.id !== t.id));
                    refresh();
                    if (threadId === t.id) await navigate({ to: "/chat" });
                  } catch {
                    toast.error("बातचीत नहीं हट सकी।");
                  }
                }}
              >
                <Trash2 className="size-3" />
              </Button>
            </div>
          ))}
        </div>
      </aside>
      {active ? (
        <ChatWindow
          key={active.id}
          thread={active}
          initialPrompt={initialPrompt}
          onSaved={refresh}
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <RiyaOrb />
          <h1 className="text-xl">
            {threadId ? "बातचीत यहाँ नहीं मिली" : "दिल की बात हो या अगला बड़ा आइडिया।"}
          </h1>
          <p className="my-4 max-w-sm text-xs leading-6 text-muted-foreground">
            {threadId
              ? "यह बातचीत दूसरे ब्राउज़र में हो सकती है, या हटाई जा चुकी है।"
              : "मैं रिया हूँ, आपकी AI साथी। आज आपके मन में क्या है?"}
          </p>
          <Button variant="neon" onClick={() => void newThread()}>
            <Plus /> नई बातचीत
          </Button>
          <p className="mt-6 flex items-center gap-2 text-[10px] text-muted-foreground">
            <ShieldCheck className="size-3" /> इतिहास सिर्फ इसी ब्राउज़र में
          </p>
        </div>
      )}
    </div>
  );
}
function ChatWindow({
  thread,
  initialPrompt,
  onSaved,
}: {
  thread: Thread;
  initialPrompt: string;
  onSaved: () => void;
}) {
  const { user } = useSession();
  const [messages, setMessages] = useState<UIMessage[]>(thread.messages);
  const [input, setInput] = useState(initialPrompt);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [error, setError] = useState("");
  const [memoryDraft, setMemoryDraft] = useState<string | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const controller = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    textarea.current?.focus();
    return () => {
      mounted.current = false;
      controller.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);
  function persist(next: UIMessage[]) {
    try {
      saveThread({
        ...thread,
        title:
          thread.title === "नई बातचीत"
            ? textOf(
                next.find((m) => m.role === "user") ?? { id: "", role: "user", parts: [] },
              ).slice(0, 36) || thread.title
            : thread.title,
        updatedAt: Date.now(),
        messages: next,
      });
      onSaved();
    } catch {
      setError("बातचीत ब्राउज़र में नहीं बच सकी। स्टोरेज जाँचें।");
    }
  }
  async function send(text: string) {
    if (!text.trim() || status === "submitted" || status === "streaming") return;
    if (!user) {
      setError("रिया से बात करने के लिए अपना निजी खाता जोड़ें।");
      return;
    }
    const userMessage: UIMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: text.trim() }],
    };
    const history = [...messages, userMessage];
    const assistant: UIMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      parts: [{ type: "text", text: "" }],
    };
    let next = [...history, assistant];
    let responseText = "";
    let finished = false;
    setMessages(history);
    persist(history);
    setInput("");
    setError("");
    setStatus("submitted");
    textarea.current?.focus();
    const abort = new AbortController();
    controller.current = abort;
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("कृपया फिर लॉगिन करें।");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          messages: history.map((m) => ({
            role: m.role,
            parts: m.parts.filter((p) => p.type === "text"),
          })),
        }),
        signal: abort.signal,
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(typeof result.error === "string" ? result.error : "अनुरोध नहीं हुआ।");
      }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("उत्तर उपलब्ध नहीं है।");
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        let newline;
        while ((newline = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, newline);
          buffer = buffer.slice(newline + 1);
          if (!line.trim()) continue;
          const event = JSON.parse(line);
          if (event.type === "delta" && typeof event.text === "string") {
            responseText += event.text;
            next = [...history, { ...assistant, parts: [{ type: "text", text: responseText }] }];
            if (mounted.current) {
              setStatus("streaming");
              setMessages(next);
            }
          }
          if (event.type === "done") finished = true;
          if (event.type === "error") throw new Error(event.error);
        }
      }
      if (!finished) throw new Error("उत्तर अधूरा रह गया।");
      persist(next);
    } catch (e) {
      if (abort.signal.aborted) {
        if (responseText) persist(next);
      } else if (mounted.current) {
        setError(e instanceof Error ? e.message : "रिया अभी जवाब नहीं दे सकी।");
        setInput(text);
      }
    } finally {
      controller.current = null;
      if (mounted.current) {
        setStatus("ready");
        textarea.current?.focus();
      }
    }
  }
  return (
    <div className="chat-main">
      <div className="mb-3 flex items-center gap-3 border-b border-border pb-3">
        <RiyaOrb small />
        <div>
          <h1 className="text-sm">BK RIYA</h1>
          <p className="mt-1 text-[10px] text-muted-foreground">आपकी आत्मीय AI साथी</p>
        </div>
        <Button asChild variant="ghost" size="icon" title="वॉइस असिस्टेंट" className="ml-auto">
          <Link to="/voice">
            <Volume2 />
          </Link>
        </Button>
        <Button asChild variant="ghost" size="icon" title="यादों की सेटिंग्स">
          <Link to="/memories" aria-label="यादों की सेटिंग्स">
            <Brain />
          </Link>
        </Button>
      </div>
      <Conversation>
        <ConversationContent className="gap-5 px-0">
          {messages.length === 0 && (
            <div className="py-12 text-center">
              <h2 className="text-lg">मैं यहाँ हूँ, Mr Badal।</h2>
              <p className="mt-3 text-xs text-muted-foreground">आज का दिन कैसा रहा?</p>
            </div>
          )}
          {messages.map((m) => (
            <Message key={m.id} from={m.role}>
              <MessageContent>
                {m.parts.map((p, i) => {
                  if (p.type === "text") return <MessageResponse key={i}>{p.text}</MessageResponse>;
                  if (p.type === "dynamic-tool")
                    return (
                      <Tool key={i} defaultOpen={false}>
                        <ToolHeader type="dynamic-tool" state={p.state} toolName={p.toolName} />
                        <ToolContent>
                          <ToolInput input={p.input} />
                          <ToolOutput output={p.output} errorText={p.errorText} />
                        </ToolContent>
                      </Tool>
                    );
                  return null;
                })}
              </MessageContent>
              {user && status === "ready" && textOf(m).trim() && (
                <MessageActions>
                  <MessageAction
                    tooltip="यह बात याद रखें"
                    onClick={() => setMemoryDraft(textOf(m))}
                  >
                    <Brain />
                  </MessageAction>
                </MessageActions>
              )}
              {m.role === "assistant" && status === "ready" && (
                <MessageActions>
                  <MessageAction
                    tooltip="उत्तर सुनें"
                    onClick={() =>
                      speakOnDevice(
                        textOf(m),
                        () => toast.error("फ़ोन पर आवाज़ नहीं चली। Chrome और मीडिया आवाज़ जाँचें।"),
                        () => {},
                      )
                    }
                  >
                    <Volume2 />
                  </MessageAction>
                  <MessageAction
                    tooltip="आवाज़ रोकें"
                    onClick={() => window.speechSynthesis?.cancel()}
                  >
                    <Square />
                  </MessageAction>
                  <MessageAction
                    tooltip="उत्तर कॉपी करें"
                    onClick={() =>
                      void navigator.clipboard
                        .writeText(textOf(m))
                        .then(() => toast.success("उत्तर कॉपी हो गया।"))
                        .catch(() => toast.error("कॉपी नहीं हो सका।"))
                    }
                  >
                    <Copy />
                  </MessageAction>
                </MessageActions>
              )}
            </Message>
          ))}
          {status === "submitted" && <Shimmer>रिया सोच रही है…</Shimmer>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      {error && (
        <p role="alert" className="my-3 text-xs leading-5 text-amber">
          {error}{" "}
          {!user && (
            <Link to="/auth" className="text-primary underline">
              लॉगिन करें
            </Link>
          )}
        </p>
      )}
      <PromptInput onSubmit={(message) => send(message.text)} className="mt-3">
        <PromptInputTextarea
          ref={textarea}
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="रिया को अपना संदेश लिखें…"
          aria-label="रिया को संदेश"
        />
        <PromptInputFooter>
          <span className="text-[9px] text-muted-foreground">
            BK RIYA · AI, वास्तविक इंसान नहीं
          </span>
          <PromptInputSubmit
            status={status}
            aria-label={
              status === "streaming" || status === "submitted" ? "उत्तर रोकें" : "संदेश भेजें"
            }
            onStop={() => controller.current?.abort()}
            disabled={status === "ready" && !input.trim()}
          />
        </PromptInputFooter>
      </PromptInput>
      {memoryDraft !== null && (
        <MemoryEditor
          initial={{ category: "detail", content: memoryDraft, sensitive: false }}
          onClose={() => setMemoryDraft(null)}
        />
      )}
    </div>
  );
}
