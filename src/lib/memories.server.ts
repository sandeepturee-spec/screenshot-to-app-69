import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { memoryContext } from "./memory-rules";

export async function readMemoryContext(client: SupabaseClient<Database>, userId: string) {
  const { data, error } = await client
    .from("assistant_memories")
    .select("category,content")
    .eq("user_id", userId)
    .eq("consent_given", true)
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("आपकी यादें नहीं पढ़ी जा सकीं। फिर कोशिश करें।");
  return memoryContext(data ?? []);
}
