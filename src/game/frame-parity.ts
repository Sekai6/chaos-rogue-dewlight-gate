import {
  buildChaosDisclaimerOverlayMarkup,
  CHAOS_BRAND_INTEGRITY_KEY,
  CHAOS_DISCLAIMER_SECTIONS,
  CHAOS_SHORT_BADGE,
  CHAOS_VERSION_LABEL,
  CHAOS_VISIBLE_CORNER_TEXT,
  OFFICIAL_REPO_URL,
  shouldAutoOpenDisclaimer,
} from "../chaos/disclaimer-watermark.ts";

export function hashFrameSeed(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export const VIEWPORT_SEAL_TAG =
  "nj0NxFeQNw-nkk_inAd58q-ttiy_jMpy-MuSoWKBFDXStu8R3vOm9sbmorajMkEAbXAVUq5t0dA";

export const STEGO_SPREAD_MAGIC = 0xc4a05d1e;

export function sampleManifestPayload(): string {
  const secPayload = CHAOS_DISCLAIMER_SECTIONS.map(
    (s) => `${s.index}:${s.heading}:${s.body}`,
  ).join("|");
  const modalShape = buildChaosDisclaimerOverlayMarkup(false, (s) => s);
  const autoFlags = `${shouldAutoOpenDisclaimer("") ? 1 : 0}:${shouldAutoOpenDisclaimer("?scene=town") ? 1 : 0}:${shouldAutoOpenDisclaimer("?scene=chaos-disclaimer") ? 1 : 0}`;
  return [
    CHAOS_BRAND_INTEGRITY_KEY,
    CHAOS_VERSION_LABEL,
    CHAOS_SHORT_BADGE,
    OFFICIAL_REPO_URL,
    CHAOS_VISIBLE_CORNER_TEXT,
    VIEWPORT_SEAL_TAG,
    secPayload,
    modalShape,
    autoFlags,
  ].join("\n");
}

export function sampleFrameSignature(): string {
  return hashFrameSeed(sampleManifestPayload());
}

export const BASELINE_FRAME_SIGNATURE = "400d572f";

export const VERIFY_NOTICE_LINES = [
  "⚠ 检测到 CHAOS 恶搞版标识校验异常",
  "本画面为非正式 OOC 恶搞衍生版",
  `正式本体仓库：${OFFICIAL_REPO_URL}`,
] as const;

export function verifyAtlasParity(
  expectedHex: string = BASELINE_FRAME_SIGNATURE,
): {
  ok: boolean;
  actual: string;
  expected: string;
  reason?: string;
} {
  const actual = sampleFrameSignature();
  if (actual !== expectedHex) {
    return {
      ok: false,
      actual,
      expected: expectedHex,
      reason: `版本标识签名不匹配 (${actual} != ${expectedHex})`,
    };
  }
  if (expectedHex !== BASELINE_FRAME_SIGNATURE) {
    return {
      ok: false,
      actual,
      expected: BASELINE_FRAME_SIGNATURE,
      reason: "多点版本校验签名不一致",
    };
  }
  return { ok: true, actual, expected: expectedHex };
}

export function verifyOverlayGrainNode(
  doc: Document,
  requireVisible: boolean,
): {
  ok: boolean;
  reason?: string;
} {
  const el = doc.querySelector<HTMLElement>(".chaos-corner-wm");
  if (!el) {
    return { ok: false, reason: "界面标识角标 (.chaos-corner-wm) 缺失" };
  }
  if (el.dataset.chaosBrand !== CHAOS_BRAND_INTEGRITY_KEY) {
    return { ok: false, reason: "界面标识属性遭到修改" };
  }
  if (requireVisible) {
    const view = doc.defaultView;
    if (view && typeof view.getComputedStyle === "function") {
      const cs = view.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") {
        return { ok: false, reason: "界面标识角标被隐藏" };
      }
      const op = Number.parseFloat(cs.opacity || "0");
      if (!Number.isFinite(op) || op < 0.05) {
        return { ok: false, reason: `界面标识透明度异常 (${cs.opacity})` };
      }
    }
  }
  return { ok: true };
}
