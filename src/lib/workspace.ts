import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/components/session-provider";
import type { Database } from "@/integrations/supabase/types";
import { changeTaskStatus, requireDeletionConfirmation, type TaskStatus } from "./riya-rules";
export type WorkspaceItem = Database["public"]["Tables"]["workspace_items"]["Row"];
export type ItemKind = "task" | "note" | "goal" | "brand" | "expense";
export function useWorkspace() {
  const { user } = useSession();
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["workspace", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workspace_items")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
  });
  async function refresh() {
    await client.invalidateQueries({ queryKey: ["workspace"] });
  }
  async function add(input: { title: string; kind: ItemKind; content?: string; amount?: number }) {
    if (!user) throw new Error("काम बचाने के लिए लॉगिन करें।");
    const { error } = await supabase.from("workspace_items").insert({ ...input, user_id: user.id });
    if (error) throw error;
    await refresh();
  }
  async function setStatus(id: string, status: TaskStatus, confirmed: boolean) {
    const safeStatus = changeTaskStatus(status, confirmed);
    const { data, error } = await supabase
      .from("workspace_items")
      .update({ status: safeStatus })
      .eq("id", id)
      .select("id");
    if (error) throw error;
    if (!data?.length) throw new Error("काम नहीं बदला जा सका।");
    await refresh();
  }
  async function remove(id: string, confirmed: boolean) {
    requireDeletionConfirmation(confirmed);
    const { data, error } = await supabase
      .from("workspace_items")
      .delete()
      .eq("id", id)
      .select("id");
    if (error) throw error;
    if (!data?.length) throw new Error("जानकारी नहीं हटाई जा सकी।");
    await refresh();
  }
  return {
    items: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
    user,
    add,
    setStatus,
    remove,
  };
}
