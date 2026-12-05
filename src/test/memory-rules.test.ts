import { describe, expect, it } from "vitest";
import { memoryInputSchema, memoryDeletionSchema, memoryContext } from "@/lib/memory-rules";
const input = {
  category: "name",
  content: "My name is Sandeep",
  sensitive: false,
  consent: true,
  sensitiveConsent: false,
};
describe("Long-term memory permission rules", () => {
  it("requires explicit permission for every saved detail", () => {
    expect(memoryInputSchema.safeParse({ ...input, consent: false }).success).toBe(false);
    expect(memoryInputSchema.parse(input).content).toBe("My name is Sandeep");
  });
  it("requires separate explicit permission for sensitive information", () => {
    expect(memoryInputSchema.safeParse({ ...input, sensitive: true }).success).toBe(false);
    expect(
      memoryInputSchema.safeParse({ ...input, sensitive: true, sensitiveConsent: true }).success,
    ).toBe(true);
  });
  it("supports names, preferences, goals, projects and conversation details", () => {
    for (const category of ["name", "preference", "goal", "project", "detail"])
      expect(memoryInputSchema.safeParse({ ...input, category }).success).toBe(true);
  });
  it("requires deletion confirmation", () => {
    const id = "bc8f19b2-0279-4c0d-944e-6351679b8591";
    expect(memoryDeletionSchema.safeParse({ id, confirmed: false }).success).toBe(false);
    expect(memoryDeletionSchema.safeParse({ id, confirmed: true }).success).toBe(true);
  });
  it("provides only approved facts to future conversations", () => {
    const context = memoryContext([{ category: "goal", content: "Open a printing business" }]);
    expect(context).toContain(
      'USER_APPROVED_FACTS_JSON=[{"category":"goal","content":"Open a printing business"}]',
    );
    expect(memoryContext([])).toContain("USER_APPROVED_FACTS_JSON=[]");
  });
});
