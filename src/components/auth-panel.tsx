import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { LogOut, ShieldCheck } from "lucide-react";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "./ui/button";
import { useSession } from "./session-provider";
export function AuthPanel() {
  const { user } = useSession();
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setNotice("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) setNotice("लॉगिन नहीं हुआ। फिर कोशिश करें।");
    } catch {
      setNotice("लॉगिन नहीं हुआ। इंटरनेट जाँचें।");
    } finally {
      setBusy(false);
    }
  }
  if (user)
    return (
      <section className="mx-auto max-w-md py-10">
        <ShieldCheck className="mb-5 size-9 text-success" />
        <h1 className="text-2xl">आपका निजी खाता</h1>
        <p className="mt-4 break-all text-sm text-muted-foreground">{user.email}</p>
        <Button asChild className="mt-6">
          <Link to="/tasks">मेरे काम खोलें</Link>
        </Button>
        <Button
          variant="outline"
          className="ml-3 mt-6"
          onClick={async () => {
            const { error } = await supabase.auth.signOut();
            if (error) setNotice("लॉगआउट नहीं हुआ।");
          }}
        >
          <LogOut /> लॉगआउट
        </Button>
        {notice && (
          <p role="status" className="mt-4 text-sm">
            {notice}
          </p>
        )}
      </section>
    );
  return (
    <section className="mx-auto max-w-sm py-5">
      <p className="eyebrow mb-4">BK RIYA · PRIVATE SPACE</p>
      <h1 className="text-2xl">
        {mode === "signup"
          ? "आपका अपना स्पेस"
          : mode === "reset"
            ? "पासवर्ड भूल गए?"
            : "वापस स्वागत है"}
      </h1>
      <p className="mb-7 mt-3 text-xs leading-6 text-muted-foreground">
        काम और सेटिंग्स सुरक्षित खाते में। बातचीत सिर्फ इसी ब्राउज़र में।
      </p>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setNotice("");
          try {
            if (mode === "reset") {
              const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: window.location.origin + "/reset-password",
              });
              setNotice(
                error ? "रीसेट लिंक नहीं भेजा जा सका।" : "ईमेल में पासवर्ड रीसेट लिंक देखें।",
              );
            } else if (mode === "signup") {
              const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: { emailRedirectTo: window.location.origin },
              });
              setNotice(
                error
                  ? "खाता नहीं बना। ईमेल और पासवर्ड जाँचें।"
                  : data.session
                    ? "खाता तैयार है।"
                    : "ईमेल में पुष्टि का लिंक खोलें, फिर लॉगिन करें।",
              );
            } else {
              const { error } = await supabase.auth.signInWithPassword({ email, password });
              if (error) setNotice("ईमेल या पासवर्ड सही नहीं है।");
            }
          } catch {
            setNotice("अनुरोध नहीं हुआ। इंटरनेट जाँचें।");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="block text-xs">
          ईमेल
          <input
            className="form-field mt-2"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {mode !== "reset" && (
          <label className="block text-xs">
            पासवर्ड
            <input
              className="form-field mt-2"
              type="password"
              minLength={8}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        <Button className="h-11 w-full" variant="neon" type="submit" disabled={busy}>
          {busy
            ? "कृपया प्रतीक्षा करें…"
            : mode === "signup"
              ? "खाता बनाएँ"
              : mode === "reset"
                ? "रीसेट लिंक भेजें"
                : "लॉगिन करें"}
        </Button>
      </form>
      {notice && (
        <p role="status" className="mt-4 text-xs leading-6 text-amber">
          {notice}
        </p>
      )}
      {mode !== "reset" && (
        <>
          <div className="my-5 text-center text-[10px] text-muted-foreground">या</div>
          <Button
            variant="outline"
            className="mb-3 h-11 w-full"
            disabled={busy}
            onClick={() => void social("google")}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Google के साथ जारी रखें
          </Button>
          <Button
            variant="outline"
            className="h-11 w-full"
            disabled={busy}
            onClick={() => void social("lovable")}
          >
            <LovableMark /> Lovable के साथ जारी रखें
          </Button>
        </>
      )}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button
          variant="link"
          size="sm"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setNotice("");
          }}
        >
          {mode === "signin" ? "नया खाता बनाएँ" : "लॉगिन करें"}
        </Button>
        {mode === "signin" && (
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setMode("reset");
              setNotice("");
            }}
          >
            पासवर्ड भूल गए?
          </Button>
        )}
      </div>
    </section>
  );
}
