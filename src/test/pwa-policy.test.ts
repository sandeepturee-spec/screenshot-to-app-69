import { describe, expect, it } from "vitest";
import { cacheableScreen, refusesOfflineWorker } from "@/lib/pwa-policy";

describe("Android offline safety", () => {
  it("allows the published home-screen app", () => {
    expect(refusesOfflineWorker("screenshot-to-app-69.lovable.app", false, true, "")).toBe(false);
  });
  it("never registers in editor previews or development", () => {
    for (const host of [
      "id-preview--project.lovable.app",
      "preview-v2--shop.gpt-eng.com",
      "project--project-dev.lovable.app",
      "app.lovableproject-dev.com",
      "beta.lovable.dev",
    ]) {
      expect(refusesOfflineWorker(host, false, true, "")).toBe(true);
    }
    expect(refusesOfflineWorker("localhost", false, false, "")).toBe(true);
    expect(refusesOfflineWorker("example.com", true, true, "")).toBe(true);
  });
  it("honors the offline kill switch without blocking custom domains", () => {
    expect(refusesOfflineWorker("preview-v2--shop.example.com", false, true, "")).toBe(false);
    expect(refusesOfflineWorker("example.com", false, true, "?sw=off")).toBe(true);
  });
  it("never stores account, workspace, OAuth or AI responses", () => {
    for (const path of [
      "/auth",
      "/settings",
      "/memories",
      "/tasks",
      "/brand",
      "/chat/private-thread",
      "/api/chat",
      "/api/live",
      "/~oauth",
    ])
      expect(cacheableScreen(path)).toBe(false);
    expect(cacheableScreen("/")).toBe(true);
    expect(cacheableScreen("/install")).toBe(true);
  });
});
