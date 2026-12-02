import type { UIMessage } from "ai";
export type Thread = { id: string; title: string; updatedAt: number; messages: UIMessage[] };
const key = "bk-riya-threads-v1";
export function readThreads(): Thread[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is Thread =>
        Boolean(t) &&
        typeof t === "object" &&
        typeof t.id === "string" &&
        typeof t.title === "string" &&
        Array.isArray(t.messages),
    );
  } catch {
    return [];
  }
}
export function saveThreads(threads: Thread[]) {
  localStorage.setItem(key, JSON.stringify(threads));
}
export function createThread(title = "नई बातचीत"): Thread {
  const thread: Thread = { id: crypto.randomUUID(), title, updatedAt: Date.now(), messages: [] };
  saveThreads([thread, ...readThreads()]);
  return thread;
}
export function saveThread(thread: Thread) {
  const previous = readThreads();
  saveThreads(
    [thread, ...previous.filter((t) => t.id !== thread.id)].sort(
      (a, b) => b.updatedAt - a.updatedAt,
    ),
  );
}
export function textOf(message: UIMessage) {
  return message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
}
