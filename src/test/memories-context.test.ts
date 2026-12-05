import { describe, expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { readMemoryContext } from "@/lib/memories.server";

describe("Private AI memory reads", () => {
  it("reads only the current user's approved facts, without conversation history", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(JSON.stringify([{ category: "project", content: "Silver Kite Studio" }]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
    const client = createClient<Database>("https://example.test", "test-key", {
      auth: { persistSession: false },
      global: { fetch: fetcher },
    });
    const result = await readMemoryContext(client, "bc8f19b2-0279-4c0d-944e-6351679b8591");
    const request = fetcher.mock.calls[0]?.[0];
    expect(request).toBeDefined();
    const url = new URL(String(request));
    expect(url.pathname).toBe("/rest/v1/assistant_memories");
    expect(url.searchParams.get("user_id")).toBe("eq.bc8f19b2-0279-4c0d-944e-6351679b8591");
    expect(url.searchParams.get("consent_given")).toBe("eq.true");
    expect(url.searchParams.get("select")).toBe("category,content");
    expect(result).toContain("Silver Kite Studio");
  });
  it("does not pretend saved memory is empty when a read fails", async () => {
    const client = createClient<Database>("https://example.test", "test-key", {
      auth: { persistSession: false },
      global: {
        fetch: vi
          .fn<typeof fetch>()
          .mockResolvedValue(new Response('{"message":"unavailable"}', { status: 403 })),
      },
    });
    await expect(
      readMemoryContext(client, "bc8f19b2-0279-4c0d-944e-6351679b8591"),
    ).rejects.toThrow();
  });
});
