import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Brain, Plus, Pencil, Trash2, ChevronLeft, ChevronRight, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/components/session-provider";
import { SectionHeading } from "@/components/section-heading";
import { MemoryEditor, type EditableMemory } from "@/components/memory-editor";
import { Button } from "@/components/ui/button";
import { listMemories, deleteMemory } from "@/lib/memories.functions";
import { memoryCategories } from "@/lib/memory-rules";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/memories")({
  head: () =>
    pageHead(
      "यादों की सेटिंग्स",
      "BK RIYA की निजी, अनुमति से बचाई गई यादें देखें, बदलें और हटाएँ।",
    ),
  component: Memories,
});
function Memories() {
  const { user } = useSession();
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<EditableMemory | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const list = useServerFn(listMemories);
  const remove = useServerFn(deleteMemory);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["memories", user?.id, page],
    enabled: Boolean(user),
    queryFn: () => list({ data: { page } }),
  });
  return (
    <>
      <SectionHeading title="रिया की यादें" subtitle="आपका नाम, आपकी पसंद, आपके सपने।" />
      {!user ? (
        <Button asChild>
          <Link to="/auth">यादों के लिए लॉगिन करें</Link>
        </Button>
      ) : (
        <section className="max-w-2xl">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm">
              <Brain className="size-4 text-primary" />
              निजी यादें
            </h2>
            <Button
              onClick={() => setEditing({ category: "detail", content: "", sensitive: false })}
            >
              <Plus />
              नई याद
            </Button>
          </div>
          <p className="mb-6 text-xs leading-6 text-muted-foreground">
            सिर्फ आपकी अनुमति से चुनी गई बातें बचती हैं, पूरी बातचीत नहीं। नई बातचीत और नई वॉइस कॉल
            में हाल की 100 यादें इस्तेमाल होंगी। पहले से खुली बातचीत में पुराने उत्तर या आवाज़ का
            संदर्भ बना रह सकता है।
          </p>
          {query.isPending ? (
            <p className="text-sm">यादें खोल रहे हैं…</p>
          ) : query.error ? (
            <div role="alert">
              <p className="text-destructive">यादें नहीं मिलीं।</p>
              <Button variant="outline" onClick={() => void query.refetch()}>
                फिर कोशिश करें
              </Button>
            </div>
          ) : (
            <>
              {!query.data?.rows.length && (
                <p className="border-y border-border py-8 text-center text-sm text-muted-foreground">
                  अभी कोई याद नहीं है।
                </p>
              )}
              <div className="divide-y divide-border">
                {query.data?.rows.map((memory) => (
                  <article key={memory.id} className="py-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-xs text-primary">
                        {Object.entries(memoryCategories).find(
                          ([key]) => key === memory.category,
                        )?.[1] ?? "ज़रूरी बात"}
                        {memory.sensitive && (
                          <LockKeyhole className="size-3" aria-label="संवेदनशील याद" />
                        )}
                      </span>
                      <div className="flex shrink-0 gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="याद बदलें"
                          title="याद बदलें"
                          onClick={() => setEditing(memory)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="याद हटाएँ"
                          title="याद हटाएँ"
                          disabled={deleting !== null}
                          onClick={async () => {
                            if (
                              !window.confirm(
                                "इस याद को खाते से हमेशा के लिए हटाएँ? पुराने चैट संदेश नहीं हटेंगे।",
                              )
                            )
                              return;
                            setDeleting(memory.id);
                            try {
                              await remove({ data: { id: memory.id, confirmed: true } });
                              await client.invalidateQueries({ queryKey: ["memories"] });
                              toast.success("याद हटा दी गई।");
                            } catch {
                              toast.error("याद नहीं हट सकी। फिर कोशिश करें।");
                            } finally {
                              setDeleting(null);
                            }
                          }}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">
                      {memory.content}
                    </p>
                    <time className="mt-2 block text-[10px] text-muted-foreground">
                      {new Date(memory.updated_at).toLocaleDateString("hi-IN")}
                    </time>
                  </article>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="पिछली यादें"
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft />
                </Button>
                <span className="text-xs text-muted-foreground">पृष्ठ {page + 1}</span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="अगली यादें"
                  disabled={!query.data?.hasMore}
                  onClick={() => setPage(page + 1)}
                >
                  <ChevronRight />
                </Button>
              </div>
            </>
          )}
          {editing && (
            <MemoryEditor
              key={editing.id ?? "new"}
              initial={editing}
              onClose={() => setEditing(null)}
            />
          )}
        </section>
      )}
    </>
  );
}
