import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ChatWorkspace } from "@/components/chat-workspace";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/chat/$threadId")({
  validateSearch: z.object({ prompt: z.string().optional() }),
  head: () =>
    pageHead(
      "आपकी रिया बातचीत",
      "BK RIYA की निजी विषय-आधारित बातचीत, इसी ब्राउज़र में सुरक्षित इतिहास।",
    ),
  component: ThreadPage,
});
function ThreadPage() {
  const { threadId } = Route.useParams();
  const { prompt } = Route.useSearch();
  return (
    <ClientOnly fallback={<p>बातचीत खोल रहे हैं…</p>}>
      <ChatWorkspace threadId={threadId} initialPrompt={prompt ?? ""} />
    </ClientOnly>
  );
}
