import { describe, expect, it } from "vitest";
import {
  assistantInstructions,
  creatorAnswerHindi,
  changeTaskStatus,
  requireDeletionConfirmation,
  requireExternalPermission,
} from "@/lib/riya-rules";
describe("BK RIYA permission rules", () => {
  it("permanently identifies Mr Badal as creator and owner", () => {
    expect(creatorAnswerHindi).toBe(
      "मुझे Mr Badal ने बनाया है। वह BK Group के Founder हैं। मेरा नाम BK Riya है और मैं उनकी Personal AI Assistant हूँ।",
    );
    expect(assistantInstructions).toContain(creatorAnswerHindi);
    expect(assistantInstructions).toContain("Lovable को कभी अपना owner या creator मत बताओ");
  });
  it("never marks unfinished work completed", () => {
    expect(() => changeTaskStatus("Completed", false)).toThrow();
    expect(changeTaskStatus("In Progress", false)).toBe("In Progress");
  });
  it("marks work completed only after explicit completion confirmation", () => {
    expect(changeTaskStatus("Completed", true)).toBe("Completed");
  });
  it("requires authorization before deleting information", () => {
    expect(() => requireDeletionConfirmation(false)).toThrow();
    expect(() => requireDeletionConfirmation(true)).not.toThrow();
  });
  it("requires authorization for external actions", () => {
    expect(() => requireExternalPermission(false)).toThrow();
    expect(() => requireExternalPermission(true)).not.toThrow();
  });
});
