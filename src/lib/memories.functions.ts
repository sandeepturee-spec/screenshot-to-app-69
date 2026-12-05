import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { memoryInputSchema, memoryDeletionSchema } from "./memory-rules";

export const listMemories = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ page: z.number().int().min(0) }).parse(input))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { data: rows, error } = await context.supabase
      .from("assistant_memories")
      .select("id,category,content,sensitive,updated_at")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false })
      .order("id")
      .range(data.page * 20, data.page * 20 + 20);
    if (error) throw new Error("यादें नहीं मिलीं। फिर कोशिश करें।");
    return { rows: rows?.slice(0, 20) ?? [], hasMore: (rows?.length ?? 0) > 20 };
  });

export const saveMemory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => memoryInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "no-store");
    const values = {
      category: data.category,
      content: data.content,
      sensitive: data.sensitive,
      consent_given: data.consent,
      sensitive_consent: data.sensitiveConsent,
      updated_at: new Date().toISOString(),
    };
    const query = data.id
      ? context.supabase
          .from("assistant_memories")
          .update(values)
          .eq("id", data.id)
          .eq("user_id", context.userId)
      : context.supabase.from("assistant_memories").insert({ ...values, user_id: context.userId });
    const { data: saved, error } = await query.select("id").single();
    if (error || !saved) throw new Error("याद नहीं बची। फिर कोशिश करें।");
    return { id: saved.id };
  });

export const deleteMemory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => memoryDeletionSchema.parse(input))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { data: removed, error } = await context.supabase
      .from("assistant_memories")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .select("id")
      .single();
    if (error || !removed) throw new Error("याद नहीं हटाई जा सकी।");
    return { id: removed.id };
  });
