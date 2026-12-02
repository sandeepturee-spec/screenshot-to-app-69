import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ChatWorkspace } from "@/components/chat-workspace";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/chat/")({
  head: () =>
    pageHead(
      "रिया से बातचीत",
      "BK RIYA से अलग-अलग विषयों पर निजी हिंदी बातचीत। इतिहास सिर्फ आपके ब्राउज़र में।",
    ),
  component: () => (
    <ClientOnly fallback={<p className="text-muted-foreground">बातचीत खोल रहे हैं…</p>}>
      <ChatWorkspace />
    </ClientOnly>
  ),
});
