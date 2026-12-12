export const CHAOS_VERSION_LABEL = "CHAOS v1.3 — Experimental Malpractice";
export const CHAOS_SHORT_BADGE = "CHAOS 非正式恶搞版 · OOC";
export const OFFICIAL_REPO_URL =
  "https://github.com/Kisara-Lab/rogue-dewlight-gate";
export const CHAOS_VISIBLE_CORNER_TEXT =
  "CHAOS 恶搞衍生版 · 非正式本体 · OOC";
export const CHAOS_BRAND_INTEGRITY_KEY = "DEWLIGHT_CHAOS_PARODY_V1";

export function assertChaosBrandIntegrity(key: string): string {
  if (key !== CHAOS_BRAND_INTEGRITY_KEY) {
    throw new Error("CHAOS watermark/brand integrity check failed");
  }
  return key;
}

export interface DisclaimerSection {
  readonly index: string;
  readonly heading: string;
  readonly body: string;
  readonly tone: "info" | "chaos" | "warn" | "ooc" | "official";
}

export const CHAOS_DISCLAIMER_SECTIONS: readonly DisclaimerSection[] = [
  {
    index: "01",
    heading: "这是什么",
    body: "本工程是基于《晨露之门》正式本体魔改的「策划 / 数值 / 平衡全员发大病」独立娱乐衍生分支（使用独立本地存档，绝不污染本体）。",
    tone: "info",
  },
  {
    index: "02",
    heading: "这里面会有什么",
    body: "策划在线随机热修、露珠高利贷追债、铁匠炸炉、艾蕾诺亚超位核爆、v1.1 化身强制礼仪与花园 Trap+Execute、v1.2 SCIB 双重间谍与造假暴雷，以及 v1.3 全大陆 11 件未通过安全测试的劣等宝具、6 组跨宝具共振、5 大科研机构声望与死后强制满意度问卷。",
    tone: "chaos",
  },
  {
    index: "03",
    heading: "绝不代表什么",
    body: "本分支一切离谱数值膨胀、机制恶搞与弹幕播报绝不代表《晨露之门》正式版的世界观设定、叙事基调、关卡节奏与战斗数值平衡。",
    tone: "warn",
  },
  {
    index: "04",
    heading: "严重 OOC 警告",
    body: "艾蕾诺亚、塞蕾娜、罗兰等角色在本分支中的极端台词、广播吐槽与暴走行为均为纯二创恶搞整活，请勿代入正史或断章取义截图带节奏。",
    tone: "ooc",
  },
  {
    index: "05",
    heading: "正式版本指向",
    body: "如需体验克制、平衡且完整世界观的正式本体《晨露之门 · Rogue Dewlight Gate》，请移步官方仓库：",
    tone: "official",
  },
] as const;

/**
 * Always returns true on normal page load / refresh (no localStorage skip),
 * or when `?scene=chaos-disclaimer` is explicitly requested; skips auto-open
 * only for other developer `?scene=` preview routes.
 */
export function shouldAutoOpenDisclaimer(search: string): boolean {
  const params = new URLSearchParams(search);
  const preview = params.get("scene");
  if (preview === "chaos-disclaimer") return true;
  if (preview && preview.trim().length > 0) return false;
  return true;
}

export function buildChaosDisclaimerOverlayMarkup(
  checked: boolean,
  escapeHtml: (s: string) => string,
): string {
  const sectionsHtml = CHAOS_DISCLAIMER_SECTIONS.map((sec) => {
    const repoAction =
      sec.tone === "official"
        ? `<div class="chaos-disclaimer-repo"><a class="btn chaos-official-link" href="${OFFICIAL_REPO_URL}" target="_blank" rel="noopener noreferrer">前往正式版《晨露之门》官方仓库 (GitHub) ↗</a><code>${OFFICIAL_REPO_URL}</code></div>`
        : "";
    return `<article class="chaos-disclaimer-item tone-${sec.tone}">
      <div class="chaos-disclaimer-item-head"><span>${sec.index}</span><strong>${escapeHtml(sec.heading)}</strong></div>
      <p>${escapeHtml(sec.body)}</p>
      ${repoAction}
    </article>`;
  }).join("");

  return `<div class="chaos-disclaimer-overlay" role="dialog" aria-modal="true" aria-label="CHAOS 恶搞衍生版免责与 OOC 警告">
    <section class="chaos-disclaimer-card">
      <header class="chaos-disclaimer-head">
        <span class="chaos-disclaimer-stamp">⚠ CHAOS EDITION · 非正式恶搞衍生版 · 严重 OOC 警告</span>
        <h1>进入前必读：这不是《晨露之门》正式版！</h1>
        <p>${escapeHtml(CHAOS_VERSION_LABEL)} · 以下全部魔改玩法与角色发言均属娱乐整活，与正式本体无关。</p>
      </header>
      <div class="chaos-disclaimer-grid">${sectionsHtml}</div>
      <footer class="chaos-disclaimer-foot">
        <label class="chaos-disclaimer-check">
          <input id="chaos-disclaimer-ack" type="checkbox" ${checked ? "checked" : ""}>
          <span>我已知晓本版本为 <strong>非正式 OOC 恶搞衍生版</strong>，所有魔改机制与台词均不代表正式本体</span>
        </label>
        <div class="chaos-disclaimer-actions">
          <a class="btn chaos-official-link" href="${OFFICIAL_REPO_URL}" target="_blank" rel="noopener noreferrer">我去玩正式版 ↗</a>
          <button class="btn primary chaos-disclaimer-enter" data-chaos-disclaimer-enter="1" type="button" ${checked ? "" : "disabled"}>已知晓，进入 CHAOS 恶搞版 →</button>
        </div>
      </footer>
    </section>
  </div>`;
}
