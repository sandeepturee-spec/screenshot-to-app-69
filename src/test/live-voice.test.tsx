import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useLiveVoice } from "@/hooks/use-live-voice";

describe("voice startup cleanup", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function mount() {
    const hook = renderHook(() => useLiveVoice({ getAccessToken: async () => "test-token" }));
    const audio = document.createElement("audio");
    Object.defineProperty(hook.result.current.audioRef, "current", {
      value: audio,
      writable: true,
    });
    return hook;
  }

  it("keeps denied microphone startup failed and permits an explicit new attempt", async () => {
    const getUserMedia = vi.fn().mockRejectedValue(new DOMException("Denied", "NotAllowedError"));
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } });
    const hook = mount();
    await act(async () => hook.result.current.start());
    expect(hook.result.current.status).toBe("closed");
    expect(hook.result.current.hasConnected).toBe(false);
    expect(hook.result.current.error).not.toBeNull();
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    await act(async () => hook.result.current.start());
    expect(getUserMedia).toHaveBeenCalledTimes(2);
  });

  it("stops the microphone without opening a paid session when ICE gathering fails", async () => {
    const stop = vi.fn();
    const track = { stop, addEventListener: vi.fn(), enabled: true };
    vi.stubGlobal("navigator", {
      mediaDevices: {
        getUserMedia: async () => ({
          getTracks: () => [track],
          getAudioTracks: () => [track],
        }),
      },
    });
    const close = vi.fn();
    class Peer {
      iceGatheringState = "gathering";
      addTrack = vi.fn();
      addEventListener = vi.fn();
      removeEventListener = vi.fn();
      createDataChannel = () => ({ addEventListener: vi.fn(), close: vi.fn() });
      createOffer = async () => ({ type: "offer", sdp: "test-offer" });
      setLocalDescription = async () => {};
      close = close;
    }
    const socket = vi.fn();
    vi.stubGlobal("RTCPeerConnection", Peer);
    vi.stubGlobal("WebSocket", socket);
    const hook = mount();
    await act(async () => hook.result.current.start());
    await act(async () => vi.advanceTimersByTimeAsync(10_000));
    expect(stop).toHaveBeenCalled();
    expect(close).toHaveBeenCalled();
    expect(socket).not.toHaveBeenCalled();
    expect(hook.result.current.status).toBe("closed");
    expect(hook.result.current.hasConnected).toBe(false);
    expect(hook.result.current.error).not.toBeNull();
  });

  it("releases a late microphone permission result after Stop during startup", async () => {
    const stop = vi.fn();
    let resolveMedia:
      ((stream: { getTracks: () => Array<{ stop: typeof stop }> }) => void) | undefined;
    const pending = new Promise<{ getTracks: () => Array<{ stop: typeof stop }> }>((resolve) => {
      resolveMedia = resolve;
    });
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: () => pending } });
    const hook = mount();
    await act(async () => hook.result.current.start());
    act(() => hook.result.current.stop());
    await act(async () => resolveMedia?.({ getTracks: () => [{ stop }] }));
    expect(stop).toHaveBeenCalledTimes(1);
    expect(hook.result.current.status).toBe("closed");
    expect(hook.result.current.hasConnected).toBe(false);
  });
});
