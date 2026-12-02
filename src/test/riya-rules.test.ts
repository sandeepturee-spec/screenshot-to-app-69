import { describe, expect, it } from "vitest";
import {
  changeTaskStatus,
  requireDeletionConfirmation,
  requireExternalPermission,
} from "@/lib/riya-rules";
describe("BK RIYA permission rules", () => {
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
