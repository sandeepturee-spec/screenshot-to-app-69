import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useLiveVoice } from "@/hooks/use-live-voice";
import { aiPaymentMessage } from "@/lib/ai-errors";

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

  it("offers explicit playback recovery when Android blocks autoplay and silences Stop", async () => {
    const track = { stop: vi.fn(), addEventListener: vi.fn(), enabled: true };
    const stream = { getTracks: () => [track], getAudioTracks: () => [track] };
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: async () => stream } });
    const listeners = new Map<string, (event: { track: typeof track }) => void>();
    class Peer {
      iceGatheringState = "complete";
      connectionState = "connected";
      localDescription = { sdp: "offer" };
      addTrack = vi.fn();
      addEventListener = (name: string, listener: (event: { track: typeof track }) => void) =>
        listeners.set(name, listener);
      createDataChannel = () => ({ readyState: "open", addEventListener: vi.fn(), close: vi.fn() });
      createOffer = async () => ({ type: "offer", sdp: "offer" });
      setLocalDescription = async () => {};
      setRemoteDescription = async () => {};
      close = vi.fn();
    }
    let socket: Socket | undefined;
    class Socket {
      static OPEN = 1;
      readyState = 1;
      onopen?: () => void;
      onmessage?: (event: { data: string }) => void;
      send = vi.fn();
      close = vi.fn();
      constructor() {
        socket = this;
      }
    }
    vi.stubGlobal("RTCPeerConnection", Peer);
    vi.stubGlobal("WebSocket", Socket);
    vi.stubGlobal(
      "MediaStream",
      class {
        constructor(public tracks: unknown[]) {}
      },
    );
    const hook = mount();
    const audio = hook.result.current.audioRef.current;
    if (!audio) throw new Error("Missing audio element");
    const play = vi
      .spyOn(audio, "play")
      .mockRejectedValueOnce(new DOMException("Blocked", "NotAllowedError"))
      .mockResolvedValue(undefined);
    const pause = vi.spyOn(audio, "pause").mockImplementation(() => {});
    await act(async () => hook.result.current.start());
    await act(async () => {
      socket?.onopen?.();
      socket?.onmessage?.({
        data: JSON.stringify({
          type: "gateway.session.created",
          transport: { type: "webrtc", sdp: "answer" },
        }),
      });
      listeners.get("track")?.({ track });
    });
    expect(hook.result.current.status).toBe("connected");
    expect(hook.result.current.playbackBlocked).toBe(true);
    await act(async () => hook.result.current.resumePlayback());
    expect(play).toHaveBeenCalledTimes(2);
    expect(hook.result.current.playbackBlocked).toBe(false);
    act(() => hook.result.current.stop());
    expect(track.stop).toHaveBeenCalled();
    expect(pause).toHaveBeenCalled();
    expect(audio.srcObject).toBeNull();
  });

  it("shows payment guidance, stops the microphone and never retries automatically", async () => {
    const track = { stop: vi.fn(), addEventListener: vi.fn(), enabled: true };
    vi.stubGlobal("navigator", {
      mediaDevices: {
        getUserMedia: async () => ({ getTracks: () => [track], getAudioTracks: () => [track] }),
      },
    });
    class Peer {
      iceGatheringState = "complete";
      localDescription = { sdp: "offer" };
      addTrack = vi.fn();
      addEventListener = vi.fn();
      close = vi.fn();
      createDataChannel = () => ({ addEventListener: vi.fn(), close: vi.fn() });
      createOffer = async () => ({ type: "offer", sdp: "offer" });
      setLocalDescription = async () => {};
    }
    let socket: Socket | undefined;
    const created = vi.fn();
    class Socket {
      static OPEN = 1;
      readyState = 1;
      onopen?: () => void;
      onmessage?: (event: { data: string }) => void;
      send = vi.fn();
      close = vi.fn();
      constructor() {
        socket = this;
        created();
      }
    }
    vi.stubGlobal("RTCPeerConnection", Peer);
    vi.stubGlobal("WebSocket", Socket);
    const hook = mount();
    await act(async () => hook.result.current.start());
    await act(async () => {
      socket?.onopen?.();
      socket?.onmessage?.({
        data: JSON.stringify({
          type: "app.error",
          error: {
            message:
              "AI Gateway rejected the request for payment reasons. Ask the workspace owner to review credits and pending generations.",
          },
        }),
      });
    });
    expect(hook.result.current.error).toBe(aiPaymentMessage);
    expect(track.stop).toHaveBeenCalled();
    expect(hook.result.current.hasConnected).toBe(false);
    await act(async () => vi.advanceTimersByTimeAsync(15_000));
    expect(hook.result.current.status).toBe("closed");
    expect(created).toHaveBeenCalledTimes(1);
  });
});
