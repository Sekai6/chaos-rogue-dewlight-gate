import {
  chaosGrantBeadCoins,
  chaosSpendBeadCoins,
  type Save,
} from "../state.ts";
import {
  getEdgeTankConfig,
  triggerEdgeTamperLock,
} from "../game/edge-authority.ts";
import {
  bumpSerenaDispleasure,
  type BourneRuntime,
} from "./bourne-madness.ts";
import {
  computeSerenaMood,
  recordSerenaOffense,
} from "./her-highness.ts";
import { ensureChaosSave } from "./pm-madness.ts";

export const CHAOS_V14_TITLE = "CHAOS v1.4 — Armored Malpractice";
export const CHAOS_V14_SUBTITLE = "《极渊重工：魔导工业革命》";
export const CHAOS_V14_PATCH_HEADLINE =
  "修复了魔王先遣军依然停留在冷兵器时代、尚未跳过火枪直接点出三代半主战坦克科技树的严重漏洞。";

export const OUTLAND_FACTORY_BANNERS: readonly {
  x: number;
  y: number;
  text: string;
}[] = [
  { x: 40380, y: 840, text: "【极渊重工 B1 车间】安全生产：0 天" },
  { x: 41380, y: 830, text: "五年计划硬指标：5 天造主战坦克，3 天过质检！" },
  { x: 42360, y: 830, text: "警告：严禁在 125mm 发射药车间搓火球术！" },
  { x: 43380, y: 840, text: "魔导工业革命万岁：996 冲刺 Q4 主战装甲交付 KPI" },
  { x: 41480, y: 1960, text: "【B2 铸心总装线】全员强制佩戴黄色安全帽 · 违者发配试炮靶场" },
];

export const MORGA_ENGINEER_TITLE = "极渊重工总工程师 · 莫尔加（佩戴安全帽）";
export const MORGA_ENGINEER_QUOTES: readonly string[] = [
  "莫尔加推了推黄色安全帽：「谁说恶魔不会搞三代半主战坦克？本工头带班赶工五天五夜了！」",
  "莫尔加：「钢针与爆反砖的良品率全在账本里——持灯者，你敢不敢吃本总工一发 125mm 试车炮？」",
];

export const VANGUARD_996_LINES: readonly string[] = [
  "「别催了！上头要求五天之内跳过火枪直接造出带复合装甲的坦克，我昨天刚焊接完炮塔！」",
  "「极渊重工 996 福报……连魔核都拿来当自动装弹机电机了！」",
  "「昨天质检员把火球丢进装药库，安全生产天数又双叒归零了……」",
];

export const SCIB_TANK_ALERT_LINE =
  "🕵 SCIB 局长紧急电报崩溃质问：「魔王军到底怎么跳过火枪直接搓出带复合装甲的三代半主战坦克的？！」";
export const TAVERN_TANK_LINE =
  "🍺 酒馆老板探头崩溃大吼：「外头那位爷！别把五十吨履带压进我的黑啤地窖！！墙要塌了！」";
export const SERENA_TANK_TOWN_LINE =
  "🌙 塞蕾娜怒斥：「哪来的丑陋无魔力违章铁王八！给本殿下把炮管收起来！！《若干规定》第四条即刻加印！」";
export const ELENOA_ANTITANK_LINE =
  "✦ 艾蕾诺亚冷眸垂视：「把这堆会喷黑烟的三代半废铁开进晨露花庭？那便连炮塔一并化作星尘吧——『超位反坦克星爆』！」";

export type TankShellKind = "HEAT-FS" | "APFSDS";
export type ArmorClass = "light" | "medium" | "heavy" | "boss" | "tank";

export interface TankTurretFlyState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  omega: number;
}

export interface TankModuleState {
  eraBricks: boolean[]; // [0..2] front glacis, [3..5] rear/side hull
  apsAmmo: number;
  apsMaxAmmo: number;
  apsLastInterceptAt: number;
  trackHp: number;
  trackMaxHp: number;
  trackBrokenUntil: number;
  hullHp: number;
  hullMaxHp: number;
  turretDetachedUntil: number;
  turretFly: TankTurretFlyState;
  shellKind: TankShellKind;
  reloadUntil: number;
  reloadDurationSec: number;
  barrelAngle: number; // radians, 0 = right, PI = left
  recoil: number;
  cookoffTriggered: boolean;
}

export function createTankModuleState(hullMaxHp = 480): TankModuleState {
  return {
    eraBricks: [true, true, true, true, true, true],
    apsAmmo: 6,
    apsMaxAmmo: 6,
    apsLastInterceptAt: -999,
    trackHp: 120,
    trackMaxHp: 120,
    trackBrokenUntil: -999,
    hullHp: hullMaxHp,
    hullMaxHp,
    turretDetachedUntil: -999,
    turretFly: {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      omega: 0,
    },
    shellKind: "HEAT-FS",
    reloadUntil: -999,
    reloadDurationSec: 0.72,
    barrelAngle: 0,
    recoil: 0,
    cookoffTriggered: false,
  };
}

export function countIntactEra(m: TankModuleState): number {
  let n = 0;
  for (const b of m.eraBricks) if (b) n++;
  return n;
}

export interface ShellBallisticsSpec {
  readonly kind: TankShellKind;
  readonly label: string;
  readonly speed: number;
  readonly baseDamage: number;
  readonly splashRadius: number;
  readonly ignoresShield: boolean;
  readonly bypassAps: boolean;
  readonly piercesEra: boolean;
  readonly canBeParried: boolean;
  readonly summary: string;
}

export const TANK_SHELL_SPECS: Record<TankShellKind, ShellBallisticsSpec> = {
  "HEAT-FS": {
    kind: "HEAT-FS",
    label: "125mm 破甲弹 (HEAT-FS)",
    speed: 640,
    baseDamage: 46,
    splashRadius: 138,
    ignoresShield: false,
    bypassAps: false,
    piercesEra: false,
    canBeParried: true,
    summary: "高爆聚能溅射清场王，可炸毁脆皮护盾；但会被 ERA 爆反抵消、被 APS 拦下，且可被徒手玩家弹反拍回。",
  },
  APFSDS: {
    kind: "APFSDS",
    label: "125mm 钢针 (APFSDS)",
    speed: 1580,
    baseDamage: 74,
    splashRadius: 22,
    ignoresShield: true,
    bypassAps: true,
    piercesEra: true,
    canBeParried: false,
    summary: "极速钨合金长杆穿甲弹，无视护盾、APS 拦不住、直穿 ERA 爆反；但打轻甲小怪会过穿减伤，大倾角入射可能叮当跳弹！",
  },
};

export interface ShellHitResolution {
  damage: number;
  overpen: boolean;
  ricochet: boolean;
  splashTriggered: boolean;
  label: string | null;
  ricochetAngleRad: number;
}

export function resolveShellVsTarget(opts: {
  shellKind: TankShellKind;
  armorClass: ArmorClass;
  impactAngleDeg?: number;
  powerScale?: number;
}): ShellHitResolution {
  const tankCfg = getEdgeTankConfig();
  if (!tankCfg) {
    triggerEdgeTamperLock("坦克火控校准凭证缺失");
    return {
      damage: 0,
      overpen: false,
      ricochet: false,
      splashTriggered: false,
      label: "⚠ 火控系统未校准",
      ricochetAngleRad: 0,
    };
  }
  const scale = opts.powerScale ?? 1;
  const angle = Math.abs(opts.impactAngleDeg ?? 0);

  if (opts.shellKind === "APFSDS") {
    if (angle >= tankCfg.apfsdsRicochetDeg) {
      return {
        damage: 0,
        overpen: false,
        ricochet: true,
        splashTriggered: false,
        label: "叮当！跳弹！未击穿装甲！",
        ricochetAngleRad: -Math.PI * 0.34,
      };
    }
    if (opts.armorClass === "light") {
      return {
        damage: Math.max(
          1,
          Math.round(tankCfg.apfsdsBaseDmg * tankCfg.apfsdsOverpenScale * scale),
        ),
        overpen: true,
        ricochet: false,
        splashTriggered: false,
        label: "过穿！无后效！",
        ricochetAngleRad: 0,
      };
    }
    const heavyBonus =
      opts.armorClass === "tank" ||
      opts.armorClass === "boss" ||
      opts.armorClass === "heavy"
        ? tankCfg.apfsdsHeavyBonus
        : 1.0;
    return {
      damage: Math.max(1, Math.round(tankCfg.apfsdsBaseDmg * heavyBonus * scale)),
      overpen: false,
      ricochet: false,
      splashTriggered: false,
      label: opts.armorClass === "tank" ? "钢针贯穿车体！" : "APFSDS 穿透打击！",
      ricochetAngleRad: 0,
    };
  }

  // HEAT-FS
  const softBonus =
    opts.armorClass === "light" || opts.armorClass === "medium" ? 1.2 : 0.92;
  return {
    damage: Math.max(1, Math.round(tankCfg.heatBaseDmg * softBonus * scale)),
    overpen: false,
    ricochet: false,
    splashTriggered: true,
    label: "HEAT-FS 聚能爆破！",
    ricochetAngleRad: 0,
  };
}

export type ModuleHitOutcome =
  | "aps-intercepted"
  | "era-detonated"
  | "ricochet"
  | "penetrated"
  | "cookoff";

export interface TankIncomingHit {
  rawDamage: number;
  hitSide: "front" | "rear";
  isProjectile: boolean;
  isExplosiveOrHeat: boolean;
  isApfsds?: boolean;
  isLowTrackHit?: boolean;
  impactAngleDeg?: number;
}

export interface TankModuleHitResult {
  outcome: ModuleHitOutcome;
  finalDamage: number;
  eraBrokenIndex: number | null;
  apsIntercepted: boolean;
  trackBroken: boolean;
  cookoff: boolean;
  knockbackAttacker: boolean;
  callout: string | null;
}

export function launchTurretOrbit(
  m: TankModuleState,
  x: number,
  y: number,
  now: number,
  dir: -1 | 1 = 1,
  duration = 8.0,
): void {
  m.turretDetachedUntil = now + duration;
  m.turretFly = {
    active: true,
    x,
    y: y - 40,
    vx: dir * 135,
    vy: -640,
    angle: 0,
    omega: dir * 8.6,
  };
}

export function stepTurretFlyPhysics(
  m: TankModuleState,
  dt: number,
  now: number,
): void {
  if (!m.turretFly.active) return;
  m.turretFly.vy += 980 * dt;
  m.turretFly.x += m.turretFly.vx * dt;
  m.turretFly.y += m.turretFly.vy * dt;
  m.turretFly.angle += m.turretFly.omega * dt;
  if (now >= m.turretDetachedUntil && m.turretDetachedUntil > 0) {
    m.turretFly.active = false;
    m.cookoffTriggered = false;
  }
}

export function applyHitToTankModules(
  m: TankModuleState,
  hit: TankIncomingHit,
  tankX: number,
  tankY: number,
  now: number,
  rng: () => number = Math.random,
): TankModuleHitResult {
  const tankCfg = getEdgeTankConfig();
  if (!tankCfg) {
    triggerEdgeTamperLock("装甲模块校准凭证缺失");
    return {
      outcome: "penetrated",
      finalDamage: 0,
      eraBrokenIndex: null,
      apsIntercepted: false,
      trackBroken: false,
      cookoff: false,
      knockbackAttacker: false,
      callout: "⚠ 装甲系统未校准",
    };
  }

  // 1. APS Hard-kill interception against medium/slow projectiles (APFSDS & melee bypass)
  if (hit.isProjectile && !hit.isApfsds && m.apsAmmo > 0) {
    m.apsAmmo -= 1;
    m.apsLastInterceptAt = now;
    return {
      outcome: "aps-intercepted",
      finalDamage: 0,
      eraBrokenIndex: null,
      apsIntercepted: true,
      trackBroken: false,
      cookoff: false,
      knockbackAttacker: false,
      callout: `APS 拦截成功！(${m.apsAmmo}/${m.apsMaxAmmo})`,
    };
  }

  // 2. Oblique ricochet check for kinetic darts
  if (hit.isApfsds && Math.abs(hit.impactAngleDeg ?? 0) >= tankCfg.apfsdsRicochetDeg) {
    return {
      outcome: "ricochet",
      finalDamage: 0,
      eraBrokenIndex: null,
      apsIntercepted: false,
      trackBroken: false,
      cookoff: false,
      knockbackAttacker: false,
      callout: "叮当！跳弹！未击穿装甲！",
    };
  }

  // 3. ERA Brick check (front uses indices 0..2, rear/side uses 3..5)
  const slotRange = hit.hitSide === "front" ? [0, 1, 2] : [3, 4, 5];
  const intactIdx = slotRange.find((idx) => m.eraBricks[idx]) ?? null;
  let dmg = Math.max(1, Math.round(hit.rawDamage));
  let eraBrokenIndex: number | null = null;

  if (intactIdx !== null) {
    if (hit.isApfsds) {
      // Steel dart punches right through ERA while still stripping a brick
      m.eraBricks[intactIdx] = false;
      eraBrokenIndex = intactIdx;
      dmg = Math.max(1, Math.round(dmg * tankCfg.eraApfsdsScale));
    } else if (hit.isExplosiveOrHeat || hit.rawDamage >= 22) {
      // ERA violently detonates, negating damage & knocking back nearby foes
      m.eraBricks[intactIdx] = false;
      eraBrokenIndex = intactIdx;
      return {
        outcome: "era-detonated",
        finalDamage: 0,
        eraBrokenIndex,
        apsIntercepted: false,
        trackBroken: false,
        cookoff: false,
        knockbackAttacker: true,
        callout: "💥 爆反起爆！抵消穿深！",
      };
    } else {
      // Light melee slashes chip hull mildly even through ERA unless exposed
      dmg = Math.max(1, Math.round(dmg * 0.45));
    }
  } else {
    // Exposed bare hull takes heightened damage
    dmg = Math.max(
      1,
      Math.round(
        dmg *
          (hit.isApfsds
            ? tankCfg.eraBareHullScaleApfsds
            : tankCfg.eraBareHullScaleHeat),
      ),
    );
  }

  // 4. Track breakage on low chassis hits
  let trackBroken = false;
  if (hit.isLowTrackHit && now >= m.trackBrokenUntil) {
    m.trackHp = Math.max(0, m.trackHp - Math.max(14, Math.round(dmg * 0.8)));
    if (m.trackHp <= 0) {
      m.trackBrokenUntil = now + 3.0;
      m.trackHp = m.trackMaxHp;
      trackBroken = true;
    }
  }

  // 5. Apply hull HP & check Ammo Rack Cook-off (turret orbital toss!)
  m.hullHp = Math.max(0, m.hullHp - dmg);
  const sideExposed = intactIdx === null;
  const highPen = !!hit.isApfsds || dmg >= 34;
  const rollCookoff =
    !m.cookoffTriggered &&
    (m.hullHp <= 0 ||
      (sideExposed && highPen && !hit.isLowTrackHit && rng() < 0.34));

  if (rollCookoff) {
    m.cookoffTriggered = true;
    launchTurretOrbit(
      m,
      tankX,
      tankY,
      now,
      hit.hitSide === "front" ? -1 : 1,
      m.hullHp <= 0 ? 4.5 : 8.0,
    );
    return {
      outcome: "cookoff",
      finalDamage: dmg,
      eraBrokenIndex,
      apsIntercepted: false,
      trackBroken,
      cookoff: true,
      knockbackAttacker: true,
      callout: "🚀 弹药架殉爆！炮塔成功入轨！",
    };
  }

  return {
    outcome: "penetrated",
    finalDamage: dmg,
    eraBrokenIndex,
    apsIntercepted: false,
    trackBroken,
    cookoff: false,
    knockbackAttacker: false,
    callout: trackBroken
      ? "🔧 履带断裂！战地抢修中 3.0s"
      : eraBrokenIndex !== null
        ? "钢针击穿 ERA 砖块！"
        : null,
  };
}

// ── Outland B1 Boss: MBT-99M 极渊主战坦克 ────────────────────────────────────
export const OUTLAND_TANK_BOSS_HOME_X = 42650;
export const OUTLAND_TANK_BOSS_Y = 1100;
export const OUTLAND_TANK_PATROL_MIN_X = 41180;
export const OUTLAND_TANK_PATROL_MAX_X = 44160;

export type TankBossPhase =
  | "dormant"
  | "patrol"
  | "aim-apfsds"
  | "fire-heat"
  | "track-repair"
  | "cookoff"
  | "defeated";

export interface TankBossRuntime {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  facing: -1 | 1;
  phase: TankBossPhase;
  phaseUntil: number;
  nextShotAt: number;
  modules: TankModuleState;
  laserTargetX: number;
  laserTargetY: number;
  lastCallout: string | null;
  calloutUntil: number;
  defeatedAt: number;
}

export function createTankBossRuntime(difficulty: "normal" | "challenge" = "normal"): TankBossRuntime {
  const hp = difficulty === "challenge" ? 760 : 540;
  const m = createTankModuleState(hp);
  m.barrelAngle = Math.PI;
  return {
    active: true,
    x: OUTLAND_TANK_BOSS_HOME_X,
    y: OUTLAND_TANK_BOSS_Y,
    vx: 0,
    facing: -1,
    phase: "dormant",
    phaseUntil: -999,
    nextShotAt: 1.5,
    modules: m,
    laserTargetX: OUTLAND_TANK_BOSS_HOME_X - 300,
    laserTargetY: OUTLAND_TANK_BOSS_Y - 30,
    lastCallout: null,
    calloutUntil: -999,
    defeatedAt: -999,
  };
}

export interface TankBossStepEvent {
  fireShell?: {
    kind: TankShellKind;
    x: number;
    y: number;
    angle: number;
  };
  callout?: string;
  defeatedNow?: boolean;
}

export function stepTankBoss(
  boss: TankBossRuntime,
  heroX: number,
  heroY: number,
  heroInOutlandB1: boolean,
  dt: number,
  now: number,
): TankBossStepEvent {
  const ev: TankBossStepEvent = {};
  stepTurretFlyPhysics(boss.modules, dt, now);
  boss.modules.recoil = Math.max(0, boss.modules.recoil - dt * 28);

  if (boss.phase === "defeated") return ev;
  if (boss.modules.hullHp <= 0) {
    if (boss.phase !== "cookoff") {
      boss.phase = "cookoff";
      boss.phaseUntil = now + 1.9;
      boss.vx = 0;
      if (!boss.modules.turretFly.active) {
        launchTurretOrbit(boss.modules, boss.x, boss.y, now, boss.facing, 4.0);
      }
      ev.callout = "💥 MBT-99M 极渊主战坦克弹药架殉爆！";
      return ev;
    }
    if (now >= boss.phaseUntil) {
      boss.phase = "defeated";
      boss.defeatedAt = now;
      ev.defeatedNow = true;
      ev.callout = "🏆 已缴获「MBT-99M 极渊主战坦克」！按 K 全图召唤驾驶！";
    }
    return ev;
  }

  if (!heroInOutlandB1) {
    boss.phase = "dormant";
    boss.vx = 0;
    return ev;
  }

  const dist = Math.abs(heroX - boss.x);
  if (boss.phase === "dormant") {
    if (dist < 1350) {
      boss.phase = "patrol";
      boss.nextShotAt = now + 1.6;
      ev.callout = "🚜 极渊重工 MBT-99M 试车号开机！「全员后退，实弹质检开始！」";
    } else {
      return ev;
    }
  }

  boss.facing = heroX >= boss.x ? 1 : -1;
  const aimDx = heroX - boss.x;
  const aimDy = heroY - 34 - (boss.y - 38);
  const rawAng = Math.atan2(aimDy, aimDx);
  boss.modules.barrelAngle = rawAng;

  // Track repair lock
  if (now < boss.modules.trackBrokenUntil) {
    boss.phase = "track-repair";
    boss.vx = 0;
  } else if (boss.phase === "track-repair") {
    boss.phase = "patrol";
  }

  // Firing state machine
  if (boss.phase === "aim-apfsds") {
    boss.vx = 0;
    if (now >= boss.phaseUntil) {
      boss.modules.shellKind = "APFSDS";
      boss.modules.recoil = 14;
      boss.phase = now < boss.modules.trackBrokenUntil ? "track-repair" : "patrol";
      boss.nextShotAt = now + 2.35;
      ev.fireShell = {
        kind: "APFSDS",
        x: boss.x + Math.cos(boss.modules.barrelAngle) * 76,
        y: boss.y - 38 + Math.sin(boss.modules.barrelAngle) * 76,
        angle: boss.modules.barrelAngle,
      };
      ev.callout = "⚡ 125mm APFSDS 钢针出膛！（APS 拦不住·快跳/冲刺躲避！）";
    }
    return ev;
  }

  if (boss.phase === "fire-heat") {
    boss.vx = 0;
    if (now >= boss.phaseUntil) {
      boss.modules.shellKind = "HEAT-FS";
      boss.modules.recoil = 12;
      boss.phase = now < boss.modules.trackBrokenUntil ? "track-repair" : "patrol";
      boss.nextShotAt = now + 2.15;
      ev.fireShell = {
        kind: "HEAT-FS",
        x: boss.x + Math.cos(boss.modules.barrelAngle) * 76,
        y: boss.y - 38 + Math.sin(boss.modules.barrelAngle) * 76,
        angle: boss.modules.barrelAngle,
      };
      ev.callout = "🔥 125mm HEAT-FS 破甲弹发射！（可爆反或右键弹反踢回！）";
    }
    return ev;
  }

  // Movement on B1 deck when tracks are intact
  if (boss.phase === "patrol") {
    const idealDist = 360;
    if (dist > idealDist + 80) {
      boss.vx = boss.facing * 135;
    } else if (dist < 210) {
      boss.vx = -boss.facing * 105;
    } else {
      boss.vx *= Math.max(0, 1 - dt * 5);
    }
    boss.x = Math.max(
      OUTLAND_TANK_PATROL_MIN_X,
      Math.min(OUTLAND_TANK_PATROL_MAX_X, boss.x + boss.vx * dt),
    );
  }

  if (now >= boss.nextShotAt && dist < 1150) {
    const useApfsds = dist >= 330 || countIntactEra(boss.modules) <= 3;
    if (useApfsds) {
      boss.phase = "aim-apfsds";
      boss.phaseUntil = now + 0.92;
      boss.laserTargetX = heroX;
      boss.laserTargetY = heroY - 30;
      boss.modules.shellKind = "APFSDS";
      ev.callout = "🔴 激光测距锁定！MBT-99M 正在装填 APFSDS 钢针！";
    } else {
      boss.phase = "fire-heat";
      boss.phaseUntil = now + 0.48;
      boss.modules.shellKind = "HEAT-FS";
      ev.callout = "🟠 MBT-99M 炮口装填 HEAT-FS 破甲弹！";
    }
  }

  return ev;
}

// ── Player Drivable Tank Runtime + Taunt / Can-Opener ────────────────────────
export interface TankShellProjectile {
  id: number;
  owner: "player" | "boss";
  kind: TankShellKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  bornAt: number;
  expiresAt: number;
  parriedByPlayer?: boolean;
  hitIds: string[];
  ricocheted?: boolean;
}

export interface TankVisualFx {
  kind: "explosion" | "aps" | "era" | "ricochet" | "overpen-trail" | "cookoff";
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  radius: number;
  until: number;
  bornAt: number;
}

export interface CanOpenerRuntime {
  phase: "idle" | "rip-turret" | "yank-hero" | "done";
  tankX: number;
  tankY: number;
  avatarX: number;
  avatarY: number;
  heroGrabX: number;
  heroGrabY: number;
  phaseUntil: number;
  startedAt: number;
  reason: string;
  callout: string;
}

export function createCanOpenerRuntime(): CanOpenerRuntime {
  return {
    phase: "idle",
    tankX: 0,
    tankY: 0,
    avatarX: 0,
    avatarY: 0,
    heroGrabX: 0,
    heroGrabY: 0,
    phaseUntil: -999,
    startedAt: -999,
    reason: "",
    callout: "",
  };
}

export interface PlayerTankRuntime {
  mounted: boolean;
  tankTauntCount: number;
  townEntranceReacted: boolean;
  modules: TankModuleState;
  terminalOpen: boolean;
  terminalTab: "garage" | "specs" | "intel";
  lastBanner: string | null;
  lastBannerUntil: number;
  canOpener: CanOpenerRuntime;
}

export function createPlayerTankRuntime(): PlayerTankRuntime {
  return {
    mounted: false,
    tankTauntCount: 0,
    townEntranceReacted: false,
    modules: createTankModuleState(420),
    terminalOpen: false,
    terminalTab: "garage",
    lastBanner: null,
    lastBannerUntil: -999,
    canOpener: createCanOpenerRuntime(),
  };
}

export const TANK_TAUNT_LINES: readonly string[] = [
  "「喂！小月鹿！你有 125mm 滑膛炮吗？有爆反装甲吗？有 APS 主动防御吗？！」",
  "「小鹿殿下，你那《若干规定》能挡住 1800m/s 脱壳穿甲钢针吗？！」",
  "「略略略——有本事过来敲我 6 块反应装甲呀！敲不穿吧小尖耳！」",
  "「报告月之王女！本座 50 吨极渊铁王八已锁定，请问现在谁是小东西？！」",
  "「轰隆隆——听见没小月鹿？时代变了！冷兵器精灵赶紧退环境吧！」",
];

export const TANK_CAN_OPENER_ETIQUETTE_LINE =
  "🌙 月之王女化身徒手掀飞炮塔后拎起小东西的衣领（兵器已缴械·重力压矮）：「五十吨？爆反？主动防御？躲在铁壳子里就觉得自己长高了？乖乖趴着行吻手礼，小罐头东西！你的破炮塔本殿下先扔树冠上了～」";

export function isTankUnlockedForPlayer(save: Save): boolean {
  return !!(save.chaos?.armoredTankCaptured || save.chaos?.armoredTankLeased);
}

export function performTankTaunt(
  save: Save,
  tankRt: PlayerTankRuntime,
  heroX: number,
  heroY: number,
  now: number,
  lastTauntAt: number,
  rng: () => number = Math.random,
): {
  fired: boolean;
  bubbleText: string;
  broadcast: string;
  canOpenerTriggered: boolean;
  apsAlarmText: string | null;
} {
  if (now - lastTauntAt < 1.2 || tankRt.canOpener.phase !== "idle") {
    return {
      fired: false,
      bubbleText: "",
      broadcast: "",
      canOpenerTriggered: false,
      apsAlarmText: null,
    };
  }
  const c = ensureChaosSave(save);
  c.serenaTauntCount = (c.serenaTauntCount ?? 0) + 1;
  tankRt.tankTauntCount += 1;

  const idx = Math.floor(
    Math.max(0, Math.min(0.999, rng())) * TANK_TAUNT_LINES.length,
  );
  const bubbleText = TANK_TAUNT_LINES[idx]!;
  recordSerenaOffense(save, "little-deer-slur");
  bumpSerenaDispleasure(save, 16);

  const tankCfg = getEdgeTankConfig();
  if (!tankCfg) {
    triggerEdgeTamperLock("装甲交互校准凭证缺失");
    return {
      fired: false,
      bubbleText: "",
      broadcast: "⚠ 装甲系统未校准",
      canOpenerTriggered: false,
      apsAlarmText: null,
    };
  }
  const mood = computeSerenaMood(save);
  const baseChance =
    mood.tier === "not-amused" || mood.tier === "betrayal-exec"
      ? tankCfg.canOpenerFuryChance
      : tankCfg.canOpenerBaseChance;
  const triggered = tankRt.tankTauntCount >= 2 || rng() < baseChance;

  if (triggered) {
    tankRt.tankTauntCount = 0;
    c.armoredCanOpenerCount = (c.armoredCanOpenerCount ?? 0) + 1;
    c.armoredLawArticle4 = true;
    grantArmoredIntel(save, "serena-tank-panic-clip", 1);
    unlockArmoredAchievement(save, "iron-turtle-can-opener");
    launchTurretOrbit(tankRt.modules, heroX, heroY, now, 1, 8.0);
    tankRt.canOpener = {
      phase: "rip-turret",
      tankX: heroX,
      tankY: heroY,
      avatarX: heroX + 12,
      avatarY: heroY - 92,
      heroGrabX: heroX,
      heroGrabY: heroY - 38,
      phaseUntil: now + 0.85,
      startedAt: now,
      reason: "开着 50 吨主战坦克按 G 嚣张挑衅小月鹿",
      callout:
        "⚠ APS 告警：超规格王室徒手力量，无法拦截！炮塔已被塞蕾娜连根掀飞！！",
    };
    return {
      fired: true,
      bubbleText,
      broadcast:
        "🌙 塞蕾娜怒极闪现炮塔顶：「五十吨？爆反？给本殿下演示一下什么叫『王室徒手开罐头』！！」",
      canOpenerTriggered: true,
      apsAlarmText: "⚠ APS 告警：超规格王室徒手力量，无法拦截！",
    };
  }

  return {
    fired: true,
    bubbleText,
    broadcast:
      "🌙 塞蕾娜隔着月镜咬牙切齿：「好啊，小东西还敢仗着铁罐头吼本殿下？再按一次 G 你就等着看炮塔飞上天吧！！」",
    canOpenerTriggered: false,
    apsAlarmText: null,
  };
}

export function stepCanOpener(
  tankRt: PlayerTankRuntime,
  now: number,
): { dismountAndEtiquette: boolean } {
  const co = tankRt.canOpener;
  if (co.phase === "idle" || co.phase === "done") {
    return { dismountAndEtiquette: false };
  }
  if (co.phase === "rip-turret") {
    const p = Math.min(1, (now - co.startedAt) / 0.85);
    co.avatarY = co.tankY - 92 + p * 34;
    if (now >= co.phaseUntil) {
      co.phase = "yank-hero";
      co.phaseUntil = now + 0.65;
      co.callout = "🌙 月光虚手伸进敞篷车舱，像拎小猫一样把持灯者拎了出来！";
    }
    return { dismountAndEtiquette: false };
  }
  if (co.phase === "yank-hero") {
    const p = Math.min(1, (now - (co.phaseUntil - 0.65)) / 0.65);
    co.heroGrabX = co.tankX + p * 74;
    co.heroGrabY = co.tankY - 38 - Math.sin(p * Math.PI) * 56;
    if (now >= co.phaseUntil) {
      co.phase = "idle";
      tankRt.mounted = false;
      return { dismountAndEtiquette: true };
    }
  }
  return { dismountAndEtiquette: false };
}

// ── Garage Actions: Capture, Lease, Repair/Resupply ──────────────────────────
export function captureTankBoss(save: Save): {
  firstCapture: boolean;
  line: string;
} {
  const c = ensureChaosSave(save);
  const firstCapture = !c.armoredTankCaptured;
  c.armoredTankCaptured = true;
  c.armoredBossKills = (c.armoredBossKills ?? 0) + 1;
  chaosGrantBeadCoins(save, firstCapture ? 45 : 22);
  grantArmoredIntel(save, "mbt-composite-armor", 1);
  grantArmoredIntel(save, "apfsds-metallurgy", 1);
  unlockArmoredAchievement(save, "abyssal-guderian");
  return {
    firstCapture,
    line: firstCapture
      ? "🏆 成功缴获 MBT-99M 极渊主战坦克！+45 珠币，全图按 K 召唤驾驶！"
      : "💥 再次击毁 MBT-99M 试车号！+22 珠币与军工样本！",
  };
}

export function leasePrototypeTank(save: Save): {
  ok: boolean;
  alreadyOwned: boolean;
  line: string;
} {
  const c = ensureChaosSave(save);
  if (c.armoredTankCaptured) {
    return {
      ok: true,
      alreadyOwned: true,
      line: "🛡 你已永久缴获 MBT-99M 主战坦克，无需签分期！直接按 K 上车！",
    };
  }
  if (c.armoredTankLeased) {
    return {
      ok: true,
      alreadyOwned: true,
      line: "📋 你已签署 0 首付试驾样车合同！随时按 K 空投上车（军工分期依然算在你头上）。",
    };
  }
  c.armoredTankLeased = true;
  c.armoredDebtCoins = (c.armoredDebtCoins ?? 0) + 120;
  grantArmoredIntel(save, "outland-996-sweatshop", 1);
  return {
    ok: true,
    alreadyOwned: false,
    line: "🚜 已签订《极渊重工 0 首付样车试驾协议》！分期债务 +120 珠币，立刻按 K 空投主战坦克！",
  };
}

export function repairAndResupplyTank(
  save: Save,
  m: TankModuleState,
  now: number,
  cost = 12,
  opts?: { paidExternally?: boolean; starCost?: number },
): { ok: boolean; line: string } {
  if (!opts?.paidExternally) {
    const spent = chaosSpendBeadCoins(save, cost);
    if (!spent) {
      return {
        ok: false,
        line: `珠币不足（战地补装 6 块 ERA + 6 发 APS + 满车体需 ${cost} 珠币）！`,
      };
    }
  }
  m.eraBricks = [true, true, true, true, true, true];
  m.apsAmmo = m.apsMaxAmmo;
  m.trackHp = m.trackMaxHp;
  m.trackBrokenUntil = -999;
  m.hullHp = m.hullMaxHp;
  m.turretDetachedUntil = -999;
  m.turretFly.active = false;
  m.cookoffTriggered = false;
  m.reloadUntil = now;
  const costLabel = opts?.paidExternally ? `-${opts.starCost ?? 2} ✦ 星痕` : `-${cost} 珠币`;
  return {
    ok: true,
    line: `🔧 极渊重工战地抢修完成 (${costLabel})：6/6 爆反 · 6/6 APS · 满车体出厂！`,
  };
}

// ── v1.4 Armored Intel Catalog (separate from v1.2 12-item & v1.3 7-item invariants) ──
export interface ArmoredIntelDef {
  readonly id: string;
  readonly title: string;
  readonly price: number;
  readonly sensitivity: "机密" | "绝密" | "禁忌";
  readonly desc: string;
}

export const ARMORED_INTEL_CATALOG: readonly ArmoredIntelDef[] = [
  {
    id: "mbt-composite-armor",
    title: "MBT-99M 复合装甲与 ERA 配方",
    price: 35,
    sensitivity: "机密",
    desc: "魔王军跳过火枪直接点出的三代半车体黑科技图纸，SCIB 分析员看完连夜申请加班费。",
  },
  {
    id: "apfsds-metallurgy",
    title: "125mm 脱壳穿甲钢针冶金样本",
    price: 45,
    sensitivity: "绝密",
    desc: "1580px/s 钨合金长杆尾翼构型，兼附《拿钢针打史莱姆为什么会过穿》学术论文。",
  },
  {
    id: "outland-996-sweatshop",
    title: "极渊重工 996 血汗流水线黑料",
    price: 20,
    sensitivity: "机密",
    desc: "揭露莫尔加戴着安全帽强迫先遣魔族五天造坦克、安全生产 0 天的荒唐内幕。",
  },
  {
    id: "aps-radar-frequency",
    title: "极渊「竞技场」APS 拦截雷达频段",
    price: 40,
    sensitivity: "绝密",
    desc: "精灵王庭最想拿到的频谱参数——免得下次月镜扫过去又触发误报。",
  },
  {
    id: "serena-tank-panic-clip",
    title: "塞蕾娜徒手掀飞 50 吨炮塔执法录像",
    price: 3,
    sensitivity: "禁忌",
    desc: "卖相极佳的禁忌吃瓜映像：月之王女亲自手撕炮塔并颁布第四条禁炮令，卖掉小心再被开罐！",
  },
];

export function grantArmoredIntel(
  save: Save,
  intelId: string,
  count = 1,
): void {
  const c = ensureChaosSave(save);
  if (!c.armoredIntelCounts) c.armoredIntelCounts = {};
  c.armoredIntelCounts[intelId] = (c.armoredIntelCounts[intelId] ?? 0) + count;
}

export function sellArmoredIntel(
  save: Save,
  intelId: string,
  buyer: "scib" | "court" | "both",
  bourneRt?: BourneRuntime,
): { ok: boolean; payout: number; line: string } {
  const item = ARMORED_INTEL_CATALOG.find((x) => x.id === intelId);
  if (!item) return { ok: false, payout: 0, line: "未知军工情报条目。" };
  const c = ensureChaosSave(save);
  const owned = c.armoredIntelCounts?.[intelId] ?? 0;
  if (owned <= 0) {
    return {
      ok: false,
      payout: 0,
      line: `尚未采集《${item.title}》样本（打坦克 Boss/试用/炸 ERA 可获取）。`,
    };
  }
  c.armoredIntelCounts![intelId] = owned - 1;
  const payout = buyer === "both" ? item.price * 2 : item.price;
  chaosGrantBeadCoins(save, payout);
  c.armoredIntelRevenue = (c.armoredIntelRevenue ?? 0) + payout;

  if (buyer === "scib" || buyer === "both") {
    c.scibTrust = Math.min(100, (c.scibTrust ?? 25) + 12);
    if (bourneRt) {
      bourneRt.lastScibQuip = `SCIB 收讫《${item.title}》：「局长手都在抖——魔王军这工业跃迁比王女更吓人！」`;
    }
  }
  if (buyer === "court" || buyer === "both") {
    c.courtTrust = Math.min(100, (c.courtTrust ?? 35) + 10);
  }
  if (buyer === "both" || item.sensitivity === "禁忌") {
    bumpSerenaDispleasure(save, item.sensitivity === "禁忌" ? 28 : 18);
    if (bourneRt) {
      bourneRt.lastSerenaQuip =
        item.sensitivity === "禁忌"
          ? "塞蕾娜：「好哇，连本殿下亲手开罐头的影像你都敢按份兜售？！」"
          : "塞蕾娜：「铁王八的破图纸还要一鱼两吃？小东西胆子越来越肥了。」";
    }
  }
  return {
    ok: true,
    payout,
    line: `💰 已出售《${item.title}》（+${payout} 珠币）！`,
  };
}

// ── v1.4 Armored Achievements (6) ────────────────────────────────────────────
export interface ArmoredAchievementDef {
  readonly id: string;
  readonly badge: string;
  readonly title: string;
  readonly condition: string;
}

export const ARMORED_ACHIEVEMENTS: readonly ArmoredAchievementDef[] = [
  {
    id: "abyssal-guderian",
    badge: "🚜",
    title: "《极渊古德里安》",
    condition: "在外域 B1 试车跑道击败并缴获 MBT-99M 极渊主战坦克。",
  },
  {
    id: "overpen-slime",
    badge: "🪡",
    title: "《高射炮打蚊子：过穿无后效》",
    condition: "用 125mm APFSDS 钢针击中轻甲小怪并触发过穿减伤。",
  },
  {
    id: "ricochet-ping",
    badge: "🔔",
    title: "《叮当！跳弹！》",
    condition: "发射或承受大倾角钢针时触发「未击穿装甲」跳弹。",
  },
  {
    id: "turret-orbit",
    badge: "🚀",
    title: "《极渊航天局：炮塔入轨》",
    condition: "打穿裸露车体触发弹药架殉爆，让坦克炮塔原地飞天。",
  },
  {
    id: "iron-turtle-can-opener",
    badge: "🥫",
    title: "《铁王八开罐器》",
    condition: "开着坦克按 G 嚣张挑衅塞蕾娜，被当场徒手掀飞炮塔拎出去行吻手礼。",
  },
  {
    id: "tank-into-town",
    badge: "🏙",
    title: "《五十吨违章占道》",
    condition: "把极渊主战坦克开进西维边镇，震慑 SCIB、酒馆老板与塞蕾娜。",
  },
];

export function unlockArmoredAchievement(save: Save, id: string): boolean {
  const c = ensureChaosSave(save);
  if (!c.armoredAchievements) c.armoredAchievements = [];
  if (c.armoredAchievements.includes(id)) return false;
  c.armoredAchievements.push(id);
  return true;
}

export function armoredBehavioralDigest(): string {
  return [
    CHAOS_V14_TITLE,
    CHAOS_V14_PATCH_HEADLINE,
    String(OUTLAND_TANK_BOSS_HOME_X),
    Object.keys(TANK_SHELL_SPECS).join(","),
    TANK_TAUNT_LINES.join("|"),
    ARMORED_INTEL_CATALOG.map((i) => `${i.id}:${i.price}`).join(","),
    ARMORED_ACHIEVEMENTS.map((a) => a.id).join(","),
  ].join("\n");
}
