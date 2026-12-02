import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, Trash2, CheckCircle2, ListTodo, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { SectionHeading } from "./section-heading";
import { useWorkspace, type ItemKind } from "@/lib/workspace";
import { taskStatuses, type TaskStatus } from "@/lib/riya-rules";
export function WorkspaceManager({ brand = false }: { brand?: boolean }) {
  const workspace = useWorkspace();
  const [tab, setTab] = useState<ItemKind>(brand ? "brand" : "task");
  const [filter, setFilter] = useState("All");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const options: { kind: ItemKind; label: string }[] = brand
    ? [
        { kind: "brand", label: "आइडिया और योजनाएँ" },
        { kind: "expense", label: "बिज़नेस खर्च" },
      ]
    : [
        { kind: "task", label: "मेरे काम" },
        { kind: "goal", label: "दैनिक लक्ष्य" },
        { kind: "note", label: "निजी नोट्स" },
      ];
  const items = workspace.items.filter(
    (i) => i.kind === tab && (filter === "All" || i.status === filter),
  );
  const weekly = workspace.items.filter(
    (i) => i.kind === "task" && new Date(i.created_at).getTime() >= Date.now() - 7 * 86400000,
  );
  async function run(action: () => Promise<void>, success: string) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
    } catch {
      toast.error("बदलाव नहीं बचा। लॉगिन और इंटरनेट जाँचें।");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <SectionHeading
        title={brand ? "BK ब्रांड मैनेजर" : "आपका पर्सनल मैनेजर"}
        subtitle={brand ? "आइडिया से अगली बड़ी शुरुआत तक।" : "आपके काम, लक्ष्य और छोटे-छोटे कदम।"}
      />
      <div className="mb-6 flex flex-wrap gap-2">
        {options.map((o) => (
          <Button
            key={o.kind}
            variant={tab === o.kind ? "default" : "ghost"}
            onClick={() => {
              setTab(o.kind);
              setFilter("All");
            }}
          >
            {o.label}
          </Button>
        ))}
      </div>
      {!workspace.user ? (
        <div className="subtle-panel mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h2 className="text-sm">आपका निजी स्पेस</h2>
            <p className="mt-2 text-xs text-muted-foreground">
              अपने काम सुरक्षित बचाने के लिए लॉगिन करें।
            </p>
          </div>
          <Button asChild>
            <Link to="/auth">लॉगिन करें</Link>
          </Button>
        </div>
      ) : (
        <form
          className="mb-6 grid gap-3 md:grid-cols-[1fr_1fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            void run(async () => {
              await workspace.add({
                title: title.trim(),
                kind: tab,
                content,
                ...(tab === "expense" ? { amount: Number(amount) } : {}),
              });
              setTitle("");
              setContent("");
              setAmount("");
            }, "जानकारी सुरक्षित बच गई।");
          }}
        >
          <input
            className="form-field"
            aria-label="शीर्षक"
            placeholder={tab === "task" ? "नया काम लिखें…" : "शीर्षक लिखें…"}
            required
            maxLength={250}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          {tab === "expense" ? (
            <input
              className="form-field"
              type="number"
              min="0"
              step=".01"
              required
              aria-label="खर्च रुपये में"
              placeholder="राशि ₹"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          ) : (
            <input
              className="form-field"
              aria-label="विवरण"
              placeholder="विवरण (वैकल्पिक)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          )}
          <Button type="submit" disabled={busy} className="h-11">
            <Plus /> जोड़ें
          </Button>
        </form>
      )}
      {tab !== "note" && tab !== "expense" && (
        <div className="mb-5 flex flex-wrap gap-2">
          {["All", ...taskStatuses].map((s) => (
            <Button
              size="sm"
              key={s}
              variant={filter === s ? "secondary" : "ghost"}
              onClick={() => setFilter(s)}
            >
              {s === "All"
                ? "सभी"
                : s === "Not Started"
                  ? "शुरू नहीं हुए"
                  : s === "In Progress"
                    ? "चल रहे हैं"
                    : "पूरे हुए"}
            </Button>
          ))}
        </div>
      )}
      {workspace.loading && <LoaderCircle className="size-5 animate-spin text-primary" />}
      {workspace.error && (
        <p role="alert" className="text-sm text-destructive">
          जानकारी नहीं मिली। इंटरनेट जाँचें और फिर पन्ना खोलें।
        </p>
      )}
      {items.length === 0 ? (
        <div className="py-14 text-center">
          <ListTodo className="mx-auto mb-4 size-8 text-muted-foreground" />
          <h2 className="text-sm">एक नई शुरुआत</h2>
          <p className="mt-2 text-xs text-muted-foreground">अभी यहाँ कोई जानकारी नहीं है।</p>
        </div>
      ) : (
        items.map((item) => (
          <div className="line-item flex items-start gap-3" key={item.id}>
            <CheckCircle2
              className={`mt-1 size-5 shrink-0 ${item.status === "Completed" ? "text-success" : "text-muted-foreground"}`}
            />
            <div className="min-w-0 flex-1">
              <h3 className="break-words text-sm">{item.title}</h3>
              {item.content && (
                <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-6 text-muted-foreground">
                  {item.content}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {tab === "expense" ? (
                  <strong className="text-sm text-cyan">
                    ₹{Number(item.amount).toLocaleString("en-IN")}
                  </strong>
                ) : (
                  tab !== "note" && (
                    <select
                      className="rounded border border-border bg-secondary px-2 py-1.5 text-[10px]"
                      aria-label={`${item.title} की स्थिति`}
                      value={item.status}
                      disabled={busy}
                      onChange={(e) => {
                        const status = e.target.value as TaskStatus;
                        const confirmed =
                          status !== "Completed" ||
                          window.confirm("क्या यह काम सच में पूरा हो चुका है?");
                        if (confirmed)
                          void run(
                            () => workspace.setStatus(item.id, status, confirmed),
                            "काम की स्थिति बच गई।",
                          );
                      }}
                    >
                      {taskStatuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  )
                )}
              </div>
            </div>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`${item.title} हटाएँ`}
              title="हटाएँ"
              disabled={busy}
              onClick={() => {
                if (window.confirm(`“${item.title}” हटाने की अनुमति दें?`))
                  void run(() => workspace.remove(item.id, true), "जानकारी हटा दी गई।");
              }}
            >
              <Trash2 className="text-muted-foreground" />
            </Button>
          </div>
        ))
      )}
      {brand && tab === "expense" && (
        <div className="mt-6 text-right text-sm">
          कुल खर्च:{" "}
          <strong className="text-cyan">
            ₹
            {workspace.items
              .filter((i) => i.kind === "expense")
              .reduce((sum, i) => sum + Number(i.amount), 0)
              .toLocaleString("en-IN")}
          </strong>
        </div>
      )}
      {!brand && (
        <section className="mt-10 border-t border-border pt-6">
          <h2 className="text-sm">इस हफ्ते जोड़े गए काम</h2>
          <p className="mt-3 text-xs text-muted-foreground">
            {weekly.filter((i) => i.status === "Completed").length} पूरे ·{" "}
            {weekly.filter((i) => i.status !== "Completed").length} बाकी · {weekly.length} कुल
          </p>
        </section>
      )}
    </>
  );
}
