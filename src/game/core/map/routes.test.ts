// STAGE-68 / MAP-02 — 갈림길·여러 입구 맵(SIM-CONTRACT 10.3): 검증기 오류, 경로 선택 결정성·분포, 길이가 다른 경로의 타깃 정렬, 시도 코어 이동, 콘텐츠 해시 불변.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GAME_CONTENT } from "../../content/gameContent";
import { STAGE_MAPS } from "../../content/stageMaps";
import { createAttempt } from "../attempt";
import { pickTarget } from "../attempt/combat";
import { validateContent, validateStageForEntry } from "../content/validate";
import { fnv1a32, pickRouteIndex } from "../sim/hash";
import { compileStageMap, MapValidationError, progressToPosition } from "./stageMap";

const w = (col: number, row: number) => ({ col, row });
type Cells = ReturnType<typeof w>[];

function fieldOf(input: unknown): string {
  try {
    compileStageMap(input);
  } catch (err) {
    expect(err).toBeInstanceOf(MapValidationError);
    return (err as MapValidationError).field;
  }
  throw new Error("검증 오류가 나야 함");
}
function messageOf(input: unknown): string {
  try {
    compileStageMap(input);
  } catch (err) {
    return (err as MapValidationError).message;
  }
  throw new Error("검증 오류가 나야 함");
}

// 기준: 출발 (0,2) → 기지 (10,6). 경로 1 은 (0,2)에서 같이 출발해 (3,2)에서 갈라졌다가 기지 직전에 합류(공통 앞·뒷부분만 공유).
const R0: Cells = [w(0, 2), w(10, 2), w(10, 6)];
const base = (extra: Cells[], reserved: Cells = []) => ({ stageId: "t", waypoints: R0, extraRoutes: extra, reservedCells: reserved });

describe("검증: 경로 사이 규칙 (10.3)", () => {
  it("정상: 공통 앞부분 + 공통 뒷부분만 공유하는 두 경로는 통과, 경로 칸 합집합·길이", () => {
    // R1 = (0,2)→(3,2)→(3,6)→(10,6): 앞 4칸 (0..3,2) 공유, 끝 기지 칸 공유. R0 = 11+4 → 15칸... 손 계산: R0 칸 수 = 11 + 4 = 15, R1 = 4 + 4 + 7 = 15
    const m = compileStageMap(base([[w(0, 2), w(3, 2), w(3, 6), w(10, 6)]]));
    expect(m.routes).toHaveLength(2);
    expect(m.routes.map((r) => r.pathCells.length)).toEqual([15, 15]);
    expect(m.routes.map((r) => r.pathLengthMt)).toEqual([14000, 14000]);
    // 합집합: R0 15칸 + R1 에만 있는 칸 = (3,3)(3,4)(3,5)(3,6)(4,6)…(9,6) = 3 + 7 = 10 → 25
    expect(m.pathCellsUnion).toHaveLength(25);
    expect(m.blocked.size).toBe(25);
  });
  it("정상: 입구가 다른 두 경로가 중간에서 합류해 기지까지 공유(공통 뒷부분)", () => {
    const m = compileStageMap({ stageId: "t", waypoints: [w(0, 2), w(8, 2), w(8, 6)], extraRoutes: [[w(8, 0), w(8, 6)]], reservedCells: [] });
    expect(m.routes).toHaveLength(2);
    expect(m.routes[1].pathLengthMt).toBe(6000);
  });
  it("경로 1개(extraRoutes 없음·빈 목록)는 기존과 같은 결과", () => {
    const a = compileStageMap({ stageId: "t", waypoints: R0, reservedCells: [] });
    const b = compileStageMap({ stageId: "t", waypoints: R0, extraRoutes: [], reservedCells: [] });
    expect(a.routes).toHaveLength(1);
    expect(b.routes).toHaveLength(1);
    expect(b.pathCellsUnion).toEqual(a.pathCells);
    expect(b.blocked).toEqual(a.blocked);
  });
  it("오류: 기지 칸이 다름", () => {
    expect(fieldOf(base([[w(0, 2), w(3, 2), w(3, 7)]]))).toBe("extraRoutes[0]");
    expect(messageOf(base([[w(0, 2), w(3, 2), w(3, 7)]]))).toContain("기지 칸");
  });
  it("오류: 완전히 같은 경로", () => {
    expect(fieldOf(base([R0]))).toBe("extraRoutes[0]");
    expect(messageOf(base([R0]))).toContain("완전히 같은");
  });
  it("오류: 교차(공통 앞·뒷부분이 아닌 곳에서 칸 공유)", () => {
    // 경로 1 이 위(5,0)에서 내려오며 경로 0 의 (5,2)를 가로지르고 기지에서 합류.
    const m = base([[w(5, 0), w(5, 6), w(10, 6)]]);
    expect(fieldOf(m)).toBe("extraRoutes[0]");
    expect(messageOf(m)).toContain("교차");
  });
  it("오류: 맞닿음(어느 경로에서도 연속하지 않은 두 칸이 상하좌우로 붙음)", () => {
    // (0,3)→(9,3) 는 경로 0 의 행 2 와 한 줄 간격 없이 붙어 있다.
    const m = base([[w(0, 3), w(9, 3), w(9, 6), w(10, 6)]]);
    expect(fieldOf(m)).toBe("extraRoutes");
    expect(messageOf(m)).toContain("맞닿음");
  });
  it("오류: 차수 4(십자) — 세 경로가 한 칸에서 동서남북으로 이어짐", () => {
    const m = {
      stageId: "t",
      waypoints: [w(0, 5), w(9, 5)],
      extraRoutes: [[w(5, 0), w(5, 5), w(9, 5)], [w(5, 9), w(5, 5), w(9, 5)]],
      reservedCells: [] as Cells,
    };
    expect(fieldOf(m)).toBe("extraRoutes");
    expect(messageOf(m)).toContain("3개를 넘음");
    // 두 경로(차수 3, T자)는 통과
    expect(compileStageMap({ ...m, extraRoutes: [m.extraRoutes[0]] }).routes).toHaveLength(2);
  });
  it("오류: 경로는 3개까지(추가 3개 → 4개)", () => {
    const three = [[w(0, 3), w(0, 4)], [w(0, 5), w(0, 6)], [w(0, 7), w(0, 8)]];
    expect(fieldOf({ ...base([]), extraRoutes: three })).toBe("extraRoutes");
    expect(messageOf({ ...base([]), extraRoutes: three })).toContain("3개까지");
  });
  it("오류: extraRoutes 형식(배열 아님·구멍), 추가 경로 안의 10.1 위반은 extraRoutes[i] 필드로 보고", () => {
    expect(fieldOf({ ...base([]), extraRoutes: "x" })).toBe("extraRoutes");
    expect(fieldOf({ ...base([]), extraRoutes: [, [w(0, 2), w(3, 2), w(10, 6)]] })).toBe("extraRoutes[0]");
    expect(fieldOf(base([[w(0, 2), w(5, 2), w(5, 2)]]))).toBe("extraRoutes[0][2]"); // 길이 0 구간
    expect(fieldOf(base([[w(4, 4), w(10, 4)]]))).toBe("extraRoutes[0][0]"); // 출발점이 가장자리가 아님
    expect(fieldOf(base([[w(0, 2), w(3, 5), w(10, 6)]]))).toBe("extraRoutes[0][1]"); // 대각
  });
  it("오류: reservedCells 가 추가 경로 칸과 겹치면 거부(합집합 기준)", () => {
    const extra = [[w(0, 2), w(3, 2), w(3, 6), w(10, 6)]];
    expect(fieldOf(base(extra, [w(3, 5)]))).toBe("reservedCells[0]");
    expect(messageOf(base(extra, [w(3, 5)]))).toContain("경로 칸과 겹침");
  });
  it("Stage 6~8 실제 맵: 정확한 경로 칸 수(32·32 / 36·37 / 28·26)와 길이", () => {
    const lens = STAGE_MAPS.slice(5).map((m) => compileStageMap(m).routes.map((r) => r.pathCells.length));
    expect(lens).toEqual([[32, 32], [36, 37], [28, 26]]);
  });
});

describe("콘텐츠 검증·해시 (STAGE-68)", () => {
  it("8개 스테이지 모두 통과, 추가 경로는 정규화 결과에 보존", () => {
    const v = validateContent(GAME_CONTENT);
    expect(v.globalErrors).toEqual([]);
    expect(v.stages.map((s) => s.errors.length)).toEqual(Array(8).fill(0));
    const e6 = validateStageForEntry(GAME_CONTENT, "stage-6-sand-oasis");
    expect(e6.ok).toBe(true);
    if (e6.ok) expect(e6.content.stage.map.extraRoutes).toHaveLength(1);
  });
  it("Stage 1~5 정규화에는 extraRoutes 키가 없고 contentHash 가 이전 main 의 값과 같다", () => {
    const e1 = validateStageForEntry(GAME_CONTENT, "stage-1-meadow-outpost");
    expect(e1.ok).toBe(true);
    if (!e1.ok) return;
    expect(Object.keys(e1.content.stage.map).sort()).toEqual(["reservedCells", "stageId", "waypoints"]);
    const golden = JSON.parse(readFileSync(new URL("../../balance/regression/golden/G1.json", import.meta.url), "utf8")) as { input: { contentHash: string } };
    expect(createAttempt(GAME_CONTENT, "stage-1-meadow-outpost", 1).contentHash).toBe(golden.input.contentHash);
    // contentHash 에는 contentVersion 이 들어간다. bal-03-v1 로 되돌려 해시하면 STAGE-68 이전 main(f90859b) G1 골든의 값과 같다(경로 기능이 Stage 1 해시를 바꾸지 않음).
    expect(createAttempt({ ...GAME_CONTENT, contentVersion: "bal-03-v1" }, "stage-1-meadow-outpost", 1).contentHash).toBe("588972295db14080");
  });
  it("extraRoutes 를 비워 넣어도(빈 배열) 정규화 결과와 해시는 같다", () => {
    const clone = structuredClone(GAME_CONTENT) as unknown as { stages: { map: Record<string, unknown> }[] };
    clone.stages[0].map.extraRoutes = [];
    expect(createAttempt(clone, "stage-1-meadow-outpost", 1).contentHash).toBe(createAttempt(GAME_CONTENT, "stage-1-meadow-outpost", 1).contentHash);
  });
});

describe("경로 선택: FNV-1a 32 (10.3)", () => {
  it("표준 시험 벡터", () => {
    expect(fnv1a32("")).toBe(2166136261);
    expect(fnv1a32("a")).toBe(0xe40c292c);
    expect(fnv1a32("foobar")).toBe(0xbf9cf968);
  });
  it("UTF-8 바이트로 해시(한글 stageId 도 결정적)", () => {
    expect(fnv1a32("가")).toBe(fnv1a32("가"));
    expect(fnv1a32("가")).not.toBe(fnv1a32("나"));
  });
  it("경로 1개면 항상 0, 2개 이상이면 fnv1a32(stageId:enemyId) mod N", () => {
    expect(pickRouteIndex("s", 7, 1)).toBe(0);
    for (let id = 1; id <= 50; id++) {
      expect(pickRouteIndex("stage-6-sand-oasis", id, 2)).toBe(fnv1a32(`stage-6-sand-oasis:${id}`) % 2);
      expect(pickRouteIndex("stage-6-sand-oasis", id, 3)).toBe(fnv1a32(`stage-6-sand-oasis:${id}`) % 3);
    }
  });
  it("손 계산: fnv1a32('stage-6-sand-oasis:1') 은 결정적이고 같은 입력은 항상 같다", () => {
    expect(pickRouteIndex("stage-6-sand-oasis", 1, 2)).toBe(pickRouteIndex("stage-6-sand-oasis", 1, 2));
  });
  it("분포: 1..200 번 적이 두 경로 모두 상당수(각 35% 이상) 쓴다 — Stage 6·7·8", () => {
    for (const id of ["stage-6-sand-oasis", "stage-7-ember-road", "stage-8-whisper-wood"]) {
      let zeros = 0;
      for (let n = 1; n <= 200; n++) if (pickRouteIndex(id, n, 2) === 0) zeros++;
      expect(zeros, id).toBeGreaterThanOrEqual(70);
      expect(zeros, id).toBeLessThanOrEqual(130);
    }
  });
});

describe("타깃 정렬: 남은 거리 = 경로 길이 − 진행도 (14.6 개정)", () => {
  it("진행도가 같아도 짧은 경로의 적이 first 에서 앞선다(남은 거리 작음), last 에서는 반대", () => {
    const a = { id: 1, remainingMt: 36000 - 10000, hp: 100, d2: 1 }; // 긴 경로(36000)
    const b = { id: 2, remainingMt: 35000 - 10000, hp: 100, d2: 1 }; // 짧은 경로(35000)
    expect(pickTarget("first", [a, b])?.id).toBe(2);
    expect(pickTarget("last", [a, b])?.id).toBe(1);
  });
  it("진행도는 짧은 경로 적이 더 작아도 남은 거리가 작으면 first", () => {
    const longRoute = { id: 1, remainingMt: 36000 - 5000, hp: 100, d2: 1 };
    const shortRoute = { id: 2, remainingMt: 35000 - 5500, hp: 100, d2: 1 };
    expect(pickTarget("first", [longRoute, shortRoute])?.id).toBe(2);
  });
  it("close·strong 의 1단계 동률은 남은 거리가 작은 쪽, 그다음 id", () => {
    const x = { id: 3, remainingMt: 30000, hp: 50, d2: 100 };
    const y = { id: 2, remainingMt: 29000, hp: 50, d2: 100 };
    expect(pickTarget("close", [x, y])?.id).toBe(2);
    expect(pickTarget("strong", [x, y])?.id).toBe(2);
    const z = { id: 1, remainingMt: 29000, hp: 50, d2: 100 };
    expect(pickTarget("close", [x, y, z])?.id).toBe(1);
  });
});

describe("시도 코어: 경로별 이동·기지 도달", () => {
  // 방어 없이 흘려보내므로 패배하지 않게 기지 HP 를 크게 한 복사본으로 돌린다.
  const sturdy = structuredClone(GAME_CONTENT) as unknown as { stages: { baseHp: number }[] };
  for (const st of sturdy.stages) st.baseHp = 100_000;
  function run(stageId: string, ticks: number) {
    const core = createAttempt(sturdy, stageId, 1);
    core.submit("startWave", {});
    const spawns = new Map<number, { tick: number; routeIndex: number; speed: number }>();
    const reached = new Map<number, number>();
    const positions: { id: number; route: number; progress: number; tick: number }[] = [];
    for (let t = 1; t <= ticks; t++) {
      const ev = core.step() as unknown as { type: string; tick: number; enemyId?: number; routeIndex?: number; speedPerTick?: number }[];
      for (const e of ev) {
        if (e.type === "enemySpawned") spawns.set(e.enemyId as number, { tick: e.tick, routeIndex: e.routeIndex as number, speed: e.speedPerTick as number });
        if (e.type === "enemyReachedBase") reached.set(e.enemyId as number, e.tick);
      }
      for (const en of (core.snapshot() as unknown as { enemies: { id: number; routeIndex: number; pathProgress: number }[] }).enemies) positions.push({ id: en.id, route: en.routeIndex, progress: en.pathProgress, tick: t });
    }
    return { spawns, reached, positions, core };
  }
  it("Stage 7: 경로 0(35000)·1(36000) 적이 각자 길이에서 기지에 도달(도달 틱 = 생성 틱 + ceil(길이/속도) − 1), enemySpawned 에 routeIndex", () => {
    const { spawns, reached } = run("stage-7-ember-road", 2400);
    expect(spawns.size).toBeGreaterThan(5);
    const lens = [35000, 36000];
    const routes = new Set<number>();
    for (const [id, s] of spawns) {
      routes.add(s.routeIndex);
      expect(s.routeIndex).toBe(pickRouteIndex("stage-7-ember-road", id, 2));
      const expected = s.tick + Math.ceil(lens[s.routeIndex] / s.speed) - 1;
      const arrive = reached.get(id);
      if (expected <= 2400) expect(arrive, `enemy ${id}`).toBe(expected);
      else expect(arrive, `enemy ${id}`).toBeUndefined(); // 아직 도착 전
    }
    expect(routes).toEqual(new Set([0, 1]));
    const arrivedRoutes = new Set([...reached.keys()].map((id) => spawns.get(id)!.routeIndex));
    expect(arrivedRoutes).toEqual(new Set([0, 1]));
  });
  it("같은 시도를 두 번 돌려도 경로·위치가 같다(결정성), 스냅샷 적에 routeIndex", () => {
    const a = run("stage-6-sand-oasis", 600);
    const b = run("stage-6-sand-oasis", 600);
    expect(a.positions).toEqual(b.positions);
    expect(a.positions.every((p) => p.route === 0 || p.route === 1)).toBe(true);
    expect(new Set(a.positions.map((p) => p.route)).size).toBe(2);
  });
  it("Stage 1~5 의 적은 모두 routeIndex 0", () => {
    const { spawns } = run("stage-3-dusk-ruins", 400);
    expect(spawns.size).toBeGreaterThan(0);
    for (const s of spawns.values()) expect(s.routeIndex).toBe(0);
  });
  it("progressToPosition: 경로 1 위치는 경로 1 을 따른다(Stage 6 갈림 이후 위·아래로 갈라짐)", () => {
    const m = compileStageMap(STAGE_MAPS[5]);
    // 갈림 칸 (5,4)는 경로 진행도 (2→4 세로 4칸 + 2칸 + 3칸 ...) 같은 곳, 그 다음 (5,3)=경로 0, (5,5)=경로 1
    const at = (r: number) => m.routes[r].pathCells.findIndex((c) => c.col === 5 && c.row === 4) * 1000;
    expect(at(0)).toBe(at(1));
    expect(progressToPosition(m, at(0) + 1000, 0)).toEqual({ x: 5500, y: 3500 });
    expect(progressToPosition(m, at(1) + 1000, 1)).toEqual({ x: 5500, y: 5500 });
  });
});
