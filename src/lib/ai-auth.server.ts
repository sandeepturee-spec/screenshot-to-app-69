import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
export async function authenticatedAIClient(token: string) {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("AI खाता सेवा उपलब्ध नहीं है।");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) throw new Error("AI से बात करने के लिए लॉगिन करें।");
  return { client, user: data.user };
}
