import { getEdgeAuthority } from "../game/edge-authority.ts";
import { resolveEdgeEndpointBase } from "../game/edge-config.ts";

export type PresenceZone = "garden" | "town" | "outland";

export interface AstralPeerState {
  id: string;
  handle: string;
  x: number;
  y: number;
  facing: 1 | -1;
  act: number;
  seenAt: number;
}

export interface AstralFlashBanner {
  id: string;
  kind: string;
  handle: string;
  zone: PresenceZone;
  text: string;
  untilAt: number;
}

export interface AstralPresenceClient {
  syncZone(zone: PresenceZone, handle: string, enabled: boolean): void;
  tick(nowMs: number, x: number, y: number, facing: 1 | -1, act: number): boolean;
  broadcastDisaster(kind: string, handle: string, zone: PresenceZone, summary: string): void;
  getPeersSnapshot(nowMs: number): AstralPeerState[];
  getRoomPeerCount(): number;
  getActiveFlash(nowMs: number): AstralFlashBanner | null;
  disconnect(): void;
}

const POS_HEARTBEAT_MS = 1500;
const POS_MIN_MOVE_PX = 12;
const PEER_STALE_MS = 7500;

export function buildPresenceWsUrl(
  zone: PresenceZone,
  handle: string,
  baseUrl = resolveEdgeEndpointBase(),
): string {
  const wsBase = baseUrl.replace(/^https:/i, "wss:").replace(/^http:/i, "ws:");
  const qs = new URLSearchParams({ zone, handle });
  return `${wsBase}/v1/presence/ws?${qs.toString()}`;
}

export function createAstralPresenceClient(
  onFlashOrPresence?: () => void,
): AstralPresenceClient {
  let ws: WebSocket | null = null;
  let currentZone: PresenceZone | null = null;
  let currentHandle = "持灯者 #0000";
  let isEnabled = true;
  let roomPeerCount = 1;
  let lastSentAt = 0;
  let lastSentX = Number.NaN;
  let lastSentY = Number.NaN;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let retryDelayMs = 4000;
  let activeFlash: AstralFlashBanner | null = null;
  let flashSeq = 0;
  const peers = new Map<string, AstralPeerState>();

  function clearReconnect() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  }

  function closeSocket() {
    clearReconnect();
    if (ws) {
      try {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onclose = null;
        ws.onerror = null;
        ws.close(1000, "switch");
      } catch {
        /* Ignore close error */
      }
      ws = null;
    }
    peers.clear();
    roomPeerCount = 1;
  }

  function triggerLocalFlash(kind: string, handle: string, zone: PresenceZone, text: string) {
    activeFlash = {
      id: `flash-${++flashSeq}-${Date.now()}`,
      kind,
      handle,
      zone,
      text,
      untilAt: Date.now() + 6500,
    };
    onFlashOrPresence?.();
  }

  function connect(zone: PresenceZone, handle: string) {
    if (!isEnabled || typeof WebSocket === "undefined") return;
    if (getEdgeAuthority().sessionToken === "node-test-lease") return;
    closeSocket();
    currentZone = zone;
    currentHandle = handle;
    lastSentAt = 0;
    lastSentX = Number.NaN;
    lastSentY = Number.NaN;
    try {
      const url = buildPresenceWsUrl(zone, handle);
      const sock = new WebSocket(url);
      ws = sock;
      sock.onopen = () => {
        retryDelayMs = 4000;
      };
      sock.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
          const mType = msg.type;
          if (mType === "presence") {
            const count = Math.max(1, Number(msg.peers) || 1);
            roomPeerCount = count;
            if (count <= 1) peers.clear();
            onFlashOrPresence?.();
          } else if (mType === "peer" && typeof msg.id === "string") {
            const seenAt = Date.now();
            peers.set(msg.id, {
              id: msg.id,
              handle: typeof msg.handle === "string" ? msg.handle : "未知持灯者",
              x: Number(msg.x) || 0,
              y: Number(msg.y) || 0,
              facing: Number(msg.facing) < 0 ? -1 : 1,
              act: Number(msg.act) || 0,
              seenAt,
            });
          } else if (mType === "disaster" && typeof msg.text === "string") {
            const z =
              msg.zone === "town" || msg.zone === "outland" ? msg.zone : "garden";
            triggerLocalFlash(
              typeof msg.kind === "string" ? msg.kind : "calamity",
              typeof msg.handle === "string" ? msg.handle : "某持灯者",
              z,
              msg.text,
            );
          }
        } catch {
          /* Ignore malformed message */
        }
      };
      sock.onerror = () => {
        /* Suppress console spam; reconnect handled in onclose */
      };
      sock.onclose = () => {
        if (ws === sock) {
          ws = null;
          roomPeerCount = 1;
          peers.clear();
          if (isEnabled && currentZone) {
            const z = currentZone;
            const h = currentHandle;
            clearReconnect();
            reconnectTimer = setTimeout(() => {
              connect(z, h);
            }, retryDelayMs);
            retryDelayMs = Math.min(30_000, Math.round(retryDelayMs * 1.6));
          }
        }
      };
    } catch {
      ws = null;
    }
  }

  return {
    syncZone(zone, handle, enabled) {
      isEnabled = enabled;
      if (!enabled) {
        currentZone = null;
        closeSocket();
        return;
      }
      if (ws && currentZone === zone && currentHandle === handle) return;
      connect(zone, handle);
    },
    tick(nowMs, x, y, facing, act) {
      for (const [k, p] of peers.entries()) {
        if (nowMs - p.seenAt > PEER_STALE_MS) peers.delete(k);
      }
      if (activeFlash && nowMs >= activeFlash.untilAt) {
        activeFlash = null;
        onFlashOrPresence?.();
      }
      // Strict Hibernation budget rule: zero upstream messages when alone (peers <= 1)
      if (!isEnabled || roomPeerCount < 2) return false;
      if (!ws || ws.readyState !== WebSocket.OPEN) return false;
      if (nowMs - lastSentAt < POS_HEARTBEAT_MS) return false;
      const moved =
        !Number.isFinite(lastSentX) ||
        !Number.isFinite(lastSentY) ||
        Math.hypot(x - lastSentX, y - lastSentY) >= POS_MIN_MOVE_PX;
      if (!moved && act === 0) return false;
      lastSentAt = nowMs;
      lastSentX = x;
      lastSentY = y;
      try {
        ws.send(
          JSON.stringify({
            type: "pos",
            x: Math.round(x),
            y: Math.round(y),
            facing: facing >= 0 ? 1 : -1,
            act,
          }),
        );
        return true;
      } catch {
        return false;
      }
    },
    broadcastDisaster(kind, handle, zone, summary) {
      if (!isEnabled) return;
      const text = `⚡【全服快讯】${handle} ${summary}`;
      triggerLocalFlash(kind, handle, zone, text);
      if (typeof fetch === "function") {
        const token = getEdgeAuthority().sessionToken;
        if (token && token !== "node-test-lease") {
          const base = resolveEdgeEndpointBase();
          void fetch(`${base}/v1/presence/disaster`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Dewlight-Session": token,
            },
            body: JSON.stringify({ kind, handle, zone, text }),
          }).catch(() => {});
        }
      }
    },
    getPeersSnapshot(nowMs) {
      const out: AstralPeerState[] = [];
      for (const [k, p] of peers.entries()) {
        if (nowMs - p.seenAt > PEER_STALE_MS) {
          peers.delete(k);
          continue;
        }
        out.push(p);
      }
      return out;
    },
    getRoomPeerCount() {
      return roomPeerCount;
    },
    getActiveFlash(nowMs) {
      if (activeFlash && nowMs >= activeFlash.untilAt) {
        activeFlash = null;
      }
      return activeFlash;
    },
    disconnect() {
      currentZone = null;
      closeSocket();
    },
  };
}
