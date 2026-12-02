import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("पासवर्ड बदलें", "BK RIYA के निजी खाते का पासवर्ड सुरक्षित रीसेट करें।"),
  component: ResetPassword,
});
function ResetPassword() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRecovery(
      window.location.hash.includes("type=recovery") ||
        window.location.search.includes("type=recovery"),
    );
  }, []);
  return (
    <section className="mx-auto max-w-sm py-8">
      <h1 className="mb-6 text-2xl">नया पासवर्ड</h1>
      {recovery ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const { error } = await supabase.auth.updateUser({ password });
            setNotice(
              error
                ? "पासवर्ड नहीं बदला। नया रीसेट लिंक माँगें।"
                : "पासवर्ड बदल गया। अब लॉगिन कर सकते हैं।",
            );
            setBusy(false);
          }}
        >
          <input
            className="form-field mb-4"
            type="password"
            aria-label="नया पासवर्ड"
            minLength={8}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" disabled={busy}>
            पासवर्ड बदलें
          </Button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          ईमेल में मिले पासवर्ड रीसेट लिंक से यह पन्ना खोलें।
        </p>
      )}
      {notice && (
        <p role="status" className="mt-4 text-sm">
          {notice}
        </p>
      )}
    </section>
  );
}
