// BURN-01 — 마법 불꽃 장판(SIM-CONTRACT 14.9) 테스트. 기대값은 손 계산한 리터럴/관계이며 제품 helper 로 계산하지 않는다.
// 공통 기하(스테이지 2): 적 출발 칸 (0,1) 중심 (500,1500), 경로는 행 1 을 따라 x = 500 + pathProgress. 틱 T 의 4단계에서 적 위치는 pathProgress = speed×(T−1)(스폰 틱 1).
//   mage 는 (0,0) 중심 (500,500)에 설치. 고정 충돌점 = 발사 시 대상 위치. 장판은 폭발 틱 E 에 생기고 startTick = E+1, expireTick = E+1+지속틱.
import { describe, expect, it } from "vitest";
import { ATTEMPT_CODE_VERSION, createAttempt, type AttemptCore } from "./attempt";
import { InvariantChecker } from "./testing/invariants";
import { seg, STAGE2_ID, uniformStage2, withValues } from "./testing/bundles";
import { initialStateHashOf, runReplay, type ReplayRecord } from "../sim/replay";
import { contentHashOf } from "../sim/hash";

type Ev = Record<string, unknown>;
type Patch = readonly [string, unknown];

const MAGE = 2;
const base = (field: string, value: number): Patch => [`towers[${MAGE}].levels.base.${field}`, value];
const inc = (upgrade: 0 | 1 | 2, field: string, value: number): Patch => [`towers[${MAGE}].levels.increments[${upgrade}].${field}`, value];

/** 장판 기본: 폭발 반경 1500, 피해 2, 지속 2000ms(40틱), 간격 500ms(10틱). 한 번만 쏘도록 주기를 길게, 적은 20mt/s(1mt/틱)로 거의 제자리, hp 는 넉넉히. */
const CALM: Patch[] = [
  base("attackPeriodMs", 60_000),
  ["enemies[0].speedMtPerSec", 20],
  ["enemies[0].hp", 100_000],
];

function bundle(patches: readonly Patch[], segments: readonly unknown[] = [seg(0, 0, 1)], prepMs = 150): unknown {
  return withValues([...CALM, ...patches], uniformStage2({ prepMs, clearReward: 20, segments }));
}

interface Snap {
  tick: number;
  phase: string;
  gold: number;
  counters: Record<string, number>;
  burnZones: Record<string, number>[];
  enemies: { id: number; hp: number; burnReadyTick: number }[];
  towers: { towerId: number }[];
}

class Sim {
  readonly log: Ev[][] = [[]];
  constructor(readonly core: AttemptCore) {}
  to(tick: number): this {
    while (this.core.completedTick < tick) this.log.push(this.core.step() as unknown as Ev[]);
    return this;
  }
  ev(tick: number, type?: string): Ev[] {
    return this.log[tick].filter((e) => type === undefined || e.type === type);
  }
  all(type: string): Ev[] {
    return this.log.flat().filter((e) => e.type === type);
  }
  get s(): Snap {
    return this.core.snapshot() as unknown as Snap;
  }
  submit(kind: string, payload: unknown): this {
    this.core.submit(kind, payload);
    return this;
  }
  /** 장판 피해 이벤트(enemyDamaged + zoneId)가 난 틱 목록(첫 적 기준). */
  zoneHitTicks(enemyId = 1): number[] {
    const out: number[] = [];
    this.log.forEach((evs, t) => {
      if (evs.some((e) => e.type === "enemyDamaged" && e.zoneId !== undefined && e.enemyId === enemyId)) out.push(t);
    });
    return out;
  }
}

type Build = readonly [towerType: string, col: number, row: number];
function start(b: unknown, builds: readonly Build[] = [["mage", 0, 0]]): Sim {
  const sim = new Sim(createAttempt(b, STAGE2_ID, 1));
  for (const [towerType, col, row] of builds) sim.submit("build", { towerType, tile: { col, row } });
  sim.submit("startWave", {});
  return sim;
}

/** 첫 폭발 틱 E 까지만 진행하고 E 를 돌려준다(그 틱이 막 끝난 상태). */
function explosionTick(sim: Sim): number {
  for (let t = 1; t <= 20; t++) {
    sim.to(t);
    if (sim.ev(t, "projectileExploded").length > 0) return t;
  }
  throw new Error("폭발 없음");
}

describe("생성 (14.9)", () => {
  it("폭발 틱 E: projectileExploded → (폭발 피해 enemyDamaged) → burnZoneCreated 순서, 장판 상태·카운터", () => {
    const sim = start(bundle([]));
    const E = explosionTick(sim);
    const types = sim.ev(E).map((e) => e.type);
    expect(types.indexOf("projectileExploded")).toBeLessThan(types.indexOf("enemyDamaged"));
    expect(types.indexOf("enemyDamaged")).toBeLessThan(types.indexOf("burnZoneCreated"));
    const created = sim.ev(E, "burnZoneCreated")[0];
    expect(created).toMatchObject({ zoneId: 1, towerId: 1, x: 500, y: 1500, radiusMt: 1500, expireTick: E + 41 });
    // 폭발 피해(20)만 적용된 상태: 같은 틱엔 장판 피해 없음
    expect(sim.ev(E, "enemyDamaged")).toHaveLength(1);
    expect(sim.ev(E, "enemyDamaged")[0]).toMatchObject({ damage: 20, projectileId: 1 });
    expect(sim.s.burnZones).toEqual([{ zoneId: 1, towerId: 1, x: 500, y: 1500, radiusMt: 1500, damage: 2, intervalTicks: 10, startTick: E + 1, expireTick: E + 41 }]);
    expect(sim.s.counters.nextZoneId).toBe(2);
  });

  it("수명 만료로 사라지는 aoe(폭발 안 함)는 장판을 만들지 않는다", () => {
    const sim = start(bundle([base("projectileTtlMs", 50)]));
    sim.to(10);
    expect(sim.all("projectileExpired")).toHaveLength(1);
    expect(sim.all("projectileExploded")).toHaveLength(0);
    expect(sim.all("burnZoneCreated")).toHaveLength(0);
    expect(sim.s.burnZones).toEqual([]);
    expect(sim.s.counters.nextZoneId).toBe(1);
  });

  it("burnDamage 0 이면 장판 없음(이벤트·상태·카운터 모두)", () => {
    const sim = start(bundle([base("burnDamage", 0), inc(0, "burnDamage", 0), inc(1, "burnDamage", 0), inc(2, "burnDamage", 0)]));
    sim.to(60);
    expect(sim.all("projectileExploded").length).toBeGreaterThan(0);
    expect(sim.all("burnZoneCreated")).toHaveLength(0);
    expect(sim.s.burnZones).toEqual([]);
    expect(sim.s.counters.nextZoneId).toBe(1);
  });

  it("장판 피해 이벤트: projectileId null, zoneId·towerId·damage·hpAfter", () => {
    const sim = start(bundle([]));
    const E = explosionTick(sim);
    sim.to(E + 1);
    const hit = sim.ev(E + 1, "enemyDamaged")[0];
    expect(hit).toMatchObject({ enemyId: 1, projectileId: null, zoneId: 1, towerId: 1, damage: 2, hpAfter: 100_000 - 20 - 2 });
  });
});

describe("피해 간격·만료 (14.9 a′)", () => {
  it("첫 피해는 폭발 다음 틱(E+1), 이후 10틱 간격(E+11·E+21·E+31), E+41 에는 장판이 사라져 피해 없음 — 총 4번 = 8", () => {
    const sim = start(bundle([]));
    const E = explosionTick(sim);
    sim.to(E + 60);
    expect(sim.zoneHitTicks()).toEqual([E + 1, E + 11, E + 21, E + 31]);
    expect(sim.s.burnZones).toEqual([]); // E+41 에 제거됨
    const hp = sim.s.enemies.find((e) => e.id === 1)?.hp;
    expect(hp).toBe(100_000 - 20 - 8);
    // E+40 에는 아직 존재, E+41 틱 4단계에서 제거
    const sim2 = start(bundle([])).to(E + 40);
    expect(sim2.s.burnZones).toHaveLength(1);
    sim2.to(E + 41);
    expect(sim2.s.burnZones).toHaveLength(0);
  });

  it("한 장판 안의 여러 적은 각자 간격으로 같은 틱에 enemyId 순으로 피해를 받는다", () => {
    const sim = start(bundle([], [seg(0, 50, 2)]));
    const E = explosionTick(sim);
    sim.to(E + 1);
    const hits = sim.ev(E + 1, "enemyDamaged").map((e) => [e.enemyId, e.zoneId]);
    expect(hits).toEqual([[1, 1], [2, 1]]);
    sim.to(E + 11);
    expect(sim.ev(E + 11, "enemyDamaged").map((e) => e.enemyId)).toEqual([1, 2]);
    expect(sim.s.enemies.map((e) => e.burnReadyTick)).toEqual([E + 21, E + 21]);
  });

  it("burnIntervalMs 가 지속과 같으면 장판당 한 번만(첫 틱) 피해", () => {
    const sim = start(bundle([base("burnIntervalMs", 2000)]));
    const E = explosionTick(sim);
    sim.to(E + 50);
    expect(sim.zoneHitTicks()).toEqual([E + 1]);
  });
});

describe("경계 (14.9: 거리² ≤ 반경², 경계 포함)", () => {
  // 간격 1틱, 지속 3000ms(60틱). 적 속도 1000mt/s(50mt/틱): 틱 T 의 4단계 위치 x = 500 + 50(T−1). 충돌점 (500,1500), 반경 1500 → x = 2000 일 때 거리 == 반경.
  const sim = (): Sim => start(bundle([base("burnIntervalMs", 50), base("burnDurationMs", 3000), ["enemies[0].speedMtPerSec", 1000]]));
  it("거리 == 반경인 틱(T=31, x=2000)까지 피해, 반경 밖(T=32, x=2050)부터 없음", () => {
    const s = sim();
    const E = explosionTick(s);
    s.to(E + 60);
    const ticks = s.zoneHitTicks();
    expect(ticks).toContain(31);
    expect(ticks).not.toContain(32);
    expect(Math.max(...ticks)).toBe(31);
    expect(Math.min(...ticks)).toBe(E + 1);
  });
});

describe("겹침: 피해는 한 번, 가장 센 장판 (14.9)", () => {
  // 마법탑 2기(설치비를 낮춰 골드 안에서): 같은 틱에 같은 적을 노려 같은 자리에 장판 2개.
  const CHEAP: Patch[] = [[`towers[${MAGE}].buildCost`, 100], [`towers[${MAGE}].upgradeCosts`, [100, 150, 200]]];
  it("동률이면 작은 zoneId 하나만(적 하나 = 한 틱 한 번)", () => {
    const sim = start(bundle(CHEAP), [["mage", 0, 0], ["mage", 0, 2]]);
    const E = explosionTick(sim);
    expect(sim.all("burnZoneCreated").map((e) => e.zoneId)).toEqual([1, 2]);
    sim.to(E + 1);
    const hits = sim.ev(E + 1, "enemyDamaged");
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ zoneId: 1, towerId: 1, damage: 2 });
  });
  it("피해가 다르면 가장 센 장판(Lv2 = 3)의 피해만, zoneId 가 커도 선택", () => {
    const sim = new Sim(createAttempt(bundle(CHEAP), STAGE2_ID, 1));
    sim.submit("build", { towerType: "mage", tile: { col: 0, row: 0 } }).submit("build", { towerType: "mage", tile: { col: 0, row: 2 } }).submit("upgrade", { towerId: 2 }).submit("startWave", {});
    const E = explosionTick(sim);
    expect(sim.all("burnZoneCreated")).toHaveLength(2);
    sim.to(E + 1);
    const hits = sim.ev(E + 1, "enemyDamaged");
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ zoneId: 2, towerId: 2, damage: 3 });
    // 이후 간격마다도 한 번씩만
    sim.to(E + 40);
    for (let t = E + 1; t <= E + 40; t++) expect(sim.ev(t, "enemyDamaged").filter((e) => e.zoneId !== undefined).length).toBeLessThanOrEqual(1);
  });
});

describe("처치·경제 (14.9)", () => {
  it("장판 피해로 죽은 적은 처치 골드를 정확히 한 번(kill 키 1개), 이후 장판이 남아도 중복 없음", () => {
    // hp 22: 폭발 20 → 2 남음, 장판 첫 피해(2)로 0. 웨이브 5개 중 1웨이브만 보고 키를 센다.
    const sim = start(bundle([["enemies[0].hp", 22]], [seg(0, 0, 1)], 5000));
    const E = explosionTick(sim);
    sim.to(E + 60);
    expect(sim.ev(E + 1, "enemyKilled")).toHaveLength(1);
    expect(sim.ev(E + 1, "economySettled").filter((e) => String(e.key).startsWith("a1:kill:e1"))).toHaveLength(1);
    expect(sim.all("economySettled").filter((e) => e.key === "a1:kill:e1")).toHaveLength(1);
    expect(sim.core.ledger().filter((l) => l.key === "a1:kill:e1")).toHaveLength(1);
    const dmg = sim.log.flat().filter((e) => e.type === "enemyDamaged" && e.zoneId !== undefined && e.enemyId === 1);
    expect(dmg).toHaveLength(1);
    expect(dmg[0]).toMatchObject({ hpAfter: 0, towerId: 1 });
  });

  it("장판이 남아 있어도 웨이브 완료를 막지 않고, 준비 단계에서 판매해도 장판은 유지되며 만료 틱에 사라진다", () => {
    const sim = start(bundle([["enemies[0].hp", 22]], [seg(0, 0, 1)], 5000));
    const E = explosionTick(sim);
    sim.to(E + 1);
    // 적이 죽은 같은 틱에 웨이브 완료 → 준비 단계 진입, 장판은 아직 있다
    expect(sim.ev(E + 1, "waveCleared")).toHaveLength(1);
    expect(sim.s.phase).toBe("preparation");
    expect(sim.s.burnZones).toHaveLength(1);
    sim.submit("sell", { towerId: 1 });
    sim.to(E + 5);
    expect(sim.s.towers).toEqual([]); // 판매됨
    expect(sim.s.burnZones).toHaveLength(1); // 장판은 그대로
    sim.to(E + 40);
    expect(sim.s.burnZones).toHaveLength(1);
    sim.to(E + 41);
    expect(sim.s.burnZones).toEqual([]);
    expect(sim.s.phase).toBe("preparation");
    // 준비 단계 동안 적이 없으니 장판 피해 이벤트도 없다(처치 이후 0건)
    expect(sim.log.slice(E + 2).flat().filter((e) => e.type === "enemyDamaged")).toEqual([]);
  });
});

describe("결정성·불변식", () => {
  it("같은 입력 → 같은 틱별 이벤트·스냅샷(두 코어)", () => {
    const run = (): { events: Ev[][]; snaps: unknown[] } => {
      const sim = start(bundle([], [seg(0, 100, 3)]), [["mage", 0, 0], ["mage", 1, 0]]);
      const snaps: unknown[] = [];
      for (let t = 1; t <= 120; t++) {
        sim.to(t);
        snaps.push(sim.s);
      }
      return { events: sim.log, snaps };
    };
    const a = run();
    const b = run();
    expect(a.events).toEqual(b.events);
    expect(a.snaps).toEqual(b.snaps);
    expect(contentHashOf(a.snaps)).toBe(contentHashOf(b.snaps));
  });

  it("상태 리플레이: 새 코어 2회 실행의 틱별 상태·이벤트·해시가 같고 장판 사건이 실제로 포함된다", () => {
    const b = bundle([], [seg(0, 100, 3)]);
    const core0 = createAttempt(b, STAGE2_ID, 1);
    const record: ReplayRecord = {
      formatVersion: 1,
      codeVersion: ATTEMPT_CODE_VERSION,
      contentHash: core0.contentHash,
      stageId: STAGE2_ID,
      attemptId: 1,
      initialStateHash: initialStateHashOf(core0.snapshot()),
      endTick: 150,
      commands: [
        { seq: 1, applyTick: 1, kind: "build", payload: { towerType: "mage", tile: { col: 0, row: 0 } } },
        { seq: 2, applyTick: 1, kind: "startWave", payload: {} },
      ],
    };
    const expectation = { formatVersion: 1, codeVersion: ATTEMPT_CODE_VERSION, contentHash: core0.contentHash };
    const run = () => runReplay(record, expectation, (r) => createAttempt(b, r.stageId, r.attemptId));
    const a1 = run();
    const a2 = run();
    expect(a1.ticks).toHaveLength(151);
    expect(a1.ticks.map((t) => t.hash)).toEqual(a2.ticks.map((t) => t.hash));
    const types = new Set(a1.ticks.flatMap((t) => t.events.map((e) => (e as { type: string }).type)));
    expect(types.has("burnZoneCreated")).toBe(true);
    expect(a1.ticks.some((t) => (t.state as { burnZones: unknown[] }).burnZones.length > 0)).toBe(true);
  });

  it("불변식: 장판 expireTick>T·zoneId 오름차순·적당 틱 1회, 겹침 시나리오 전체 틱", () => {
    const sim = new Sim(createAttempt(bundle([[`towers[${MAGE}].buildCost`, 100], ["enemies[0].speedMtPerSec", 100]], [seg(0, 50, 6)]), STAGE2_ID, 1));
    sim.submit("build", { towerType: "mage", tile: { col: 0, row: 0 } }).submit("build", { towerType: "mage", tile: { col: 1, row: 0 } }).submit("build", { towerType: "mage", tile: { col: 2, row: 0 } }).submit("startWave", {});
    const checker = new InvariantChecker(sim.core.stageContent);
    for (let t = 1; t <= 200; t++) {
      sim.to(t);
      checker.check(t, sim.s, sim.log[t]);
      if (sim.core.isResult()) break;
    }
    expect(sim.all("burnZoneCreated").length).toBeGreaterThan(1);
    expect(sim.log.flat().some((e) => e.type === "enemyDamaged" && e.zoneId !== undefined)).toBe(true);
  });
});
