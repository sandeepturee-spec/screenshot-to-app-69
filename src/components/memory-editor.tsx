import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { saveMemory } from "@/lib/memories.functions";
import { memoryCategories, memoryInputSchema } from "@/lib/memory-rules";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";

export type EditableMemory = { id?: string; category: string; content: string; sensitive: boolean };
export function MemoryEditor({
  initial,
  onClose,
}: {
  initial: EditableMemory;
  onClose: () => void;
}) {
  const [content, setContent] = useState(initial.content.slice(0, 1200));
  const [category, setCategory] = useState(initial.category);
  const [sensitive, setSensitive] = useState(initial.sensitive);
  const [consent, setConsent] = useState(false);
  const [sensitiveConsent, setSensitiveConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = useServerFn(saveMemory);
  const client = useQueryClient();
  function revokeConsent() {
    setConsent(false);
    setSensitiveConsent(false);
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogTitle>{initial.id ? "याद बदलें" : "रिया को याद रहे"}</DialogTitle>
        <DialogDescription>
          सिर्फ चुनी हुई बात आपके निजी खाते में बचेगी। पासवर्ड, OTP या बैंक विवरण न जोड़ें।
        </DialogDescription>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            const parsed = memoryInputSchema.safeParse({
              ...(initial.id ? { id: initial.id } : {}),
              content,
              category,
              sensitive,
              consent,
              sensitiveConsent,
            });
            if (!parsed.success) {
              setError(parsed.error.issues[0]?.message ?? "अनुमति और जानकारी जाँचें।");
              return;
            }
            setBusy(true);
            try {
              await save({ data: parsed.data });
              await client.invalidateQueries({ queryKey: ["memories"] });
              toast.success("याद सुरक्षित बच गई।");
              onClose();
            } catch {
              setError("याद नहीं बची। लॉगिन और इंटरनेट जाँचें।");
            } finally {
              setBusy(false);
            }
          }}
        >
          <label className="block text-sm">
            श्रेणी
            <select
              aria-label="याद की श्रेणी"
              className="form-field mt-2"
              value={category}
              disabled={busy}
              onChange={(e) => {
                setCategory(e.target.value);
                revokeConsent();
              }}
            >
              {Object.entries(memoryCategories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            याद रखने की बात
            <textarea
              aria-label="याद रखने की बात"
              className="form-field mt-2 min-h-28"
              maxLength={1200}
              required
              value={content}
              disabled={busy}
              onChange={(e) => {
                setContent(e.target.value);
                revokeConsent();
              }}
            />
          </label>
          <label className="flex items-start gap-3 text-xs leading-6">
            <Checkbox
              aria-label="संवेदनशील जानकारी"
              checked={sensitive}
              disabled={busy}
              onCheckedChange={(v) => {
                setSensitive(v === true);
                revokeConsent();
              }}
            />
            यह निजी या संवेदनशील जानकारी है
          </label>
          <label className="flex items-start gap-3 text-xs leading-6">
            <Checkbox
              aria-label="याद रखने की अनुमति"
              checked={consent}
              disabled={busy}
              onCheckedChange={(v) => setConsent(v === true)}
            />
            मैं इस बात को बचाने और भविष्य की AI बातचीत में इस्तेमाल करने की अनुमति देता/देती हूँ।
          </label>
          {sensitive && (
            <label className="flex items-start gap-3 text-xs leading-6 text-amber">
              <Checkbox
                aria-label="संवेदनशील जानकारी की अनुमति"
                checked={sensitiveConsent}
                disabled={busy}
                onCheckedChange={(v) => setSensitiveConsent(v === true)}
              />
              मैं इस संवेदनशील जानकारी को खाते में बचाने और AI सेवा के साथ साझा करने की स्पष्ट
              अनुमति देता/देती हूँ।
            </label>
          )}
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={busy || !consent || (sensitive && !sensitiveConsent)}>
              <Save />
              {busy ? "बचा रहे हैं…" : "याद बचाएँ"}
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
              रद्द करें
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
