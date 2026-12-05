import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Save, Smartphone, Brain } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/components/session-provider";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { pageHead } from "@/lib/page-head";
import type { Database } from "@/integrations/supabase/types";
export const Route = createFileRoute("/settings")({
  head: () => pageHead("सेटिंग्स", "BK RIYA की भाषा, आत्मीय साथी मोड और आपकी स्वीकृत निजी पसंद।"),
  component: Settings,
});
type SettingsRow = Database["public"]["Tables"]["assistant_settings"]["Row"];
function Settings() {
  const { user } = useSession();
  const query = useQuery({
    queryKey: ["settings", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("assistant_settings")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  return (
    <>
      <SectionHeading
        title="आपकी रिया, आपका तरीका।"
        subtitle="भाषा, पसंद और अनुमतियाँ — सब आपके नियंत्रण में।"
      />
      {!user ? (
        <Button asChild>
          <Link to="/auth">सेटिंग्स बचाने के लिए लॉगिन करें</Link>
        </Button>
      ) : query.isLoading ? (
        <p className="text-sm text-muted-foreground">सेटिंग्स खोल रहे हैं…</p>
      ) : query.error ? (
        <p role="alert" className="text-destructive">
          सेटिंग्स नहीं मिलीं। फिर कोशिश करें।
        </p>
      ) : (
        <SettingsForm key={JSON.stringify(query.data)} initial={query.data} userId={user.id} />
      )}
      <section className="mt-10 max-w-xl border-t border-border pt-6">
        <Button asChild variant="outline" className="mb-6">
          <Link to="/memories">
            <Brain />
            यादों की सेटिंग्स
          </Link>
        </Button>
        <div className="mb-4 flex gap-2 text-sm">
          <ShieldCheck className="size-4 text-success" /> सुरक्षित और स्पष्ट
        </div>
        <p className="text-xs leading-7 text-muted-foreground">
          बातचीत इसी ब्राउज़र में रहती है। AI उत्तर के लिए पूरी बातचीत सुरक्षित सेवा को भेजी जाती
          है। काम और सेटिंग्स निजी खाते में हैं। रिया AI है, वास्तविक इंसान नहीं।
        </p>
        <div className="mt-6 flex items-center gap-2 text-sm">
          <Smartphone className="size-4 text-cyan" /> Android फ़ोन सुविधाएँ
        </div>
        <p className="mt-3 text-xs leading-7 text-muted-foreground">
          कॉल करना, नोटिफ़िकेशन पढ़ना और अपने आप संदेश भेजना अभी उपलब्ध नहीं है। इन सुविधाओं के लिए
          अलग Android ऐप और स्पष्ट अनुमतियाँ चाहिए। रिया अभी संदेश का मसौदा बना सकती है।
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/install">
            <Smartphone /> Android पर इंस्टॉल करें
          </Link>
        </Button>
      </section>
    </>
  );
}
function SettingsForm({
  initial,
  userId,
}: {
  initial: SettingsRow | null | undefined;
  userId: string;
}) {
  const [language, setLanguage] = useState(initial?.language ?? "Hindi");
  const [companion, setCompanion] = useState(initial?.companion_mode ?? true);
  const [spoken, setSpoken] = useState(initial?.spoken_replies ?? true);
  const [preferences, setPreferences] = useState(initial?.approved_preferences ?? "");
  const [busy, setBusy] = useState(false);
  const client = useQueryClient();
  return (
    <form
      className="max-w-xl space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          preferences !== initial?.approved_preferences &&
          preferences.trim() &&
          !window.confirm("क्या रिया को ये पसंद याद रखने की अनुमति है?")
        )
          return;
        setBusy(true);
        const { error } = await supabase.from("assistant_settings").upsert({
          user_id: userId,
          language,
          companion_mode: companion,
          spoken_replies: spoken,
          approved_preferences: preferences,
        });
        if (error) toast.error("सेटिंग्स नहीं बचीं।");
        else {
          toast.success("आपकी सेटिंग्स सुरक्षित बच गईं।");
          await client.invalidateQueries({ queryKey: ["settings"] });
        }
        setBusy(false);
      }}
    >
      <label className="block text-sm">
        बातचीत की भाषा
        <select
          className="form-field mt-3"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="Hindi">हिंदी</option>
          <option value="English">English</option>
          <option value="Hinglish">Hinglish</option>
        </select>
      </label>
      <div className="line-item flex items-center justify-between">
        <div>
          <h2 className="text-sm">आत्मीय साथी मोड</h2>
          <p className="mt-2 text-xs text-muted-foreground">गर्मजोशी से, एक करीबी AI साथी की तरह</p>
        </div>
        <Switch checked={companion} onCheckedChange={setCompanion} aria-label="आत्मीय साथी मोड" />
      </div>
      <div className="line-item flex items-center justify-between">
        <div>
          <h2 className="text-sm">बोले गए उत्तर</h2>
          <p className="mt-2 text-xs text-muted-foreground">वॉइस कॉल में आवाज़ से उत्तर</p>
        </div>
        <Switch checked={spoken} onCheckedChange={setSpoken} aria-label="बोले गए उत्तर" />
      </div>
      <label className="block text-sm">
        रिया को क्या याद रहे?
        <textarea
          className="form-field mt-3 min-h-28"
          placeholder="आपकी स्पष्ट स्वीकृत पसंद…"
          value={preferences}
          maxLength={3000}
          onChange={(e) => setPreferences(e.target.value)}
        />
      </label>
      <p className="text-[11px] text-muted-foreground">
        वॉइस प्रदाता: Lovable AI Live · आवाज़: Marin
      </p>
      <Button type="submit" variant="neon" disabled={busy}>
        <Save /> सेटिंग्स बचाएँ
      </Button>
    </form>
  );
}
