// ART-03 — 길 타일 자동 배치: 3맵 전부, 모든 모퉁이 4방향, 바닥 변형 결정성.
import { describe, expect, it } from "vitest";
import { STAGE_MAPS } from "../content/stageMaps";
import { compileStageMap, type CompiledStageMap } from "../core/map/stageMap";
import { computePathTiles, groundVariant, pathSprites, spawnRotation } from "./pathTiles";

const mk = (waypoints: { col: number; row: number }[]): CompiledStageMap => compileStageMap({ stageId: "t", waypoints, reservedCells: [] });
const c = (col: number, row: number) => ({ col, row });

describe("computePathTiles", () => {
  it("직선: 가로는 회전 0, 세로는 90(위→아래·아래→위 모두)", () => {
    const h = computePathTiles(mk([c(0, 2), c(4, 2)]));
    expect(h.map((t) => [t.base, t.rotation])).toEqual(Array(5).fill(["straight", 0]));
    const down = computePathTiles(mk([c(2, 0), c(2, 3)]));
    expect(down.every((t) => t.base === "straight" && t.rotation === 90)).toBe(true);
    const up = computePathTiles(mk([c(2, 7), c(2, 4)]));
    expect(up.every((t) => t.base === "straight" && t.rotation === 90)).toBe(true);
  });

  it("첫 칸은 spawn, 마지막 칸은 gate, 그 칸 아래 길(base)도 있다", () => {
    const t = computePathTiles(mk([c(0, 1), c(3, 1)]));
    expect(t[0]).toMatchObject({ kind: "spawn", base: "straight", rotation: 0 });
    expect(t[3]).toMatchObject({ kind: "gate", base: "straight", rotation: 0 });
    expect(t[1].kind).toBe("straight");
  });

  // 모퉁이 4방향: (들어오는 쪽 이웃, 나가는 쪽 이웃) → 기준 corner = 왼쪽에서 들어와 아래로. 시계 방향 90° 마다 W+S → N+W → E+N → S+E.
  const cases: { name: string; wp: { col: number; row: number }[]; rot: number }[] = [
    { name: "왼쪽 이웃+아래 이웃 (왼→오른, 아래로)", wp: [c(0, 1), c(2, 1), c(2, 3)], rot: 0 },
    { name: "위 이웃+왼쪽 이웃 (위→아래, 왼쪽으로)", wp: [c(2, 0), c(2, 2), c(0, 2)], rot: 90 },
    { name: "오른쪽 이웃+위 이웃 (오른→왼, 위로)", wp: [c(13, 3), c(10, 3), c(10, 1)], rot: 180 },
    { name: "아래 이웃+오른쪽 이웃 (아래→위, 오른쪽으로)", wp: [c(5, 7), c(5, 4), c(8, 4)], rot: 270 },
  ];
  for (const k of cases) {
    it(`모퉁이 ${k.name} → 회전 ${k.rot}`, () => {
      const tiles = computePathTiles(mk(k.wp));
      const corner = tiles.filter((t) => t.base === "corner");
      expect(corner).toHaveLength(1);
      expect(corner[0].rotation).toBe(k.rot);
    });
  }
  it("반대 방향으로 걷는 같은 모퉁이도 같은 회전(연결 쌍만 본다)", () => {
    const a = computePathTiles(mk([c(0, 1), c(2, 1), c(2, 3)])).find((t) => t.base === "corner")!;
    const b = computePathTiles(mk([c(2, 7), c(2, 1), c(0, 1)])).find((t) => t.base === "corner")!;
    expect(b.rotation).toBe(a.rotation);
  });

  for (const [i, m] of STAGE_MAPS.entries()) {
    it(`Stage ${i + 1}: 경로 칸(합집합)마다 하나, 이웃 연결과 일치, 출발점마다 spawn, 기지 gate`, () => {
      const map = compileStageMap(m);
      const tiles = computePathTiles(map);
      expect(tiles).toHaveLength(map.pathCellsUnion.length);
      expect(tiles.map((t) => [t.col, t.row])).toEqual(map.pathCellsUnion.map((p) => [p.col, p.row]));
      const starts = new Set(map.routes.map((r) => `${r.pathCells[0].col},${r.pathCells[0].row}`));
      expect(tiles.filter((t) => t.kind === "spawn").map((t) => `${t.col},${t.row}`).sort()).toEqual([...starts].sort());
      expect(tiles.filter((t) => t.kind === "gate")).toHaveLength(1);
      const base = map.pathCells[map.pathCells.length - 1];
      expect(tiles.find((t) => t.kind === "gate")).toMatchObject({ col: base.col, row: base.row });
      if (map.routes.length === 1) {
        expect(tiles.filter((t) => t.base === "corner")).toHaveLength(map.waypoints.length - 2);
        expect(tiles.some((t) => t.base === "tee")).toBe(false);
      }
      // 직선 방향이 실제 연결과 일치
      for (const t of tiles) {
        if (t.base !== "straight") continue;
        const horizontal = t.conn.includes("E") || t.conn.includes("W");
        expect(t.rotation).toBe(horizontal ? 0 : 90);
      }
    });
  }

  it("T자(차수 3): Stage 6 의 갈림 칸 (4,4)와 합류 칸 (9,4)", () => {
    const map = compileStageMap(STAGE_MAPS[5]);
    const tiles = new Map(computePathTiles(map).map((t) => [`${t.col},${t.row}`, t]));
    // (4,4): 서쪽 (3,4)·북쪽 (4,3)·남쪽 (4,5) 으로 이어지고 동쪽이 막힘 → 기준(북 막힘)에서 시계 90
    expect(tiles.get("4,4")).toMatchObject({ base: "tee", rotation: 90, conn: ["N", "S", "W"] });
    // (9,4): 북 (9,3)·남 (9,5)·동 (10,4) 으로 이어지고 서쪽이 막힘 → 270
    expect(tiles.get("9,4")).toMatchObject({ base: "tee", rotation: 270, conn: ["N", "E", "S"] });
    expect([...tiles.values()].filter((t) => t.base === "tee")).toHaveLength(2);
  });
  it("T자: Stage 7 합류 (7,4)는 북·서·동(남쪽 막힘), Stage 8 은 갈림 (2,4) 하나뿐이고 기지 칸(13,4)은 북·남으로 이어진 직선 gate", () => {
    const t7 = new Map(computePathTiles(compileStageMap(STAGE_MAPS[6])).map((t) => [`${t.col},${t.row}`, t]));
    expect(t7.get("7,4")).toMatchObject({ base: "tee", rotation: 180, conn: ["N", "E", "W"] });
    const t8 = computePathTiles(compileStageMap(STAGE_MAPS[7]));
    expect(t8.filter((t) => t.base === "tee").map((t) => [t.col, t.row])).toEqual([[2, 4]]);
    expect(t8.find((t) => t.kind === "gate")).toMatchObject({ col: 13, row: 4, base: "straight", rotation: 90, conn: ["N", "S"] });
  });

  it("pathSprites: tee 그림이 있으면 그것 하나, 없고 직선·모퉁이가 있으면 겹침 2장, 둘 다 없으면 빈 목록(도형)", () => {
    const t = computePathTiles(compileStageMap(STAGE_MAPS[5])).find((x) => x.col === 4 && x.row === 4)!;
    expect(pathSprites(t, () => true)).toEqual([{ base: "tee", rotation: 90 }]);
    const s = pathSprites(t, (b) => b !== "tee");
    expect(s).toHaveLength(2);
    expect(s[0]).toEqual({ base: "straight", rotation: 90 }); // 통과선 N–S
    expect(s[1].base).toBe("corner");
    expect(pathSprites(t, () => false)).toEqual([]);
    const plain = computePathTiles(compileStageMap(STAGE_MAPS[0]))[1];
    expect(pathSprites(plain, (b) => b === "straight")).toEqual([{ base: "straight", rotation: 0 }]);
    expect(pathSprites(plain, () => false)).toEqual([]);
  });
});

describe("groundVariant", () => {
  it("1~3, 같은 칸은 항상 같은 값, 세 변형이 모두 쓰인다", () => {
    const seen = new Set<number>();
    for (let r = 0; r < 8; r++)
      for (let col = 0; col < 14; col++) {
        const v = groundVariant(col, r);
        expect([1, 2, 3]).toContain(v);
        expect(groundVariant(col, r)).toBe(v);
        seen.add(v);
      }
    expect(seen.size).toBe(3);
  });
  it("주기 무늬가 없다: 대각선 이웃·가로 이웃이 항상 같거나 항상 다르지 않고 변형 비율이 고르다", () => {
    let diagSame = 0;
    let diagTotal = 0;
    const count = [0, 0, 0];
    for (let r = 1; r < 8; r++)
      for (let col = 0; col < 13; col++) {
        diagTotal += 1;
        if (groundVariant(col, r) === groundVariant(col + 1, r - 1)) diagSame += 1;
      }
    for (let r = 0; r < 8; r++) for (let col = 0; col < 14; col++) count[groundVariant(col, r) - 1] += 1;
    expect(diagSame).toBeGreaterThan(0);
    expect(diagSame).toBeLessThan(diagTotal);
    for (const n of count) expect(n).toBeGreaterThan(25);
    // 한 행이 123123… 처럼 3 주기로 반복하지 않는다
    for (let r = 0; r < 8; r++) {
      let periodic = true;
      for (let col = 3; col < 14; col++) if (groundVariant(col, r) !== groundVariant(col - 3, r)) periodic = false;
      expect(periodic).toBe(false);
    }
  });
});

describe("spawnRotation (STAGE-45)", () => {
  it("생성 그림은 길이 나가는 방향으로 돌린다: Stage 1~3 은 동쪽 0, Stage 4 는 위에서 아래라 90, Stage 7 은 두 입구 모두 서쪽에서 동쪽이라 0", () => {
    expect(STAGE_MAPS.map((m) => spawnRotation(compileStageMap(m)))).toEqual([0, 0, 0, 90, 0, 0, 0, 0]);
    expect(spawnRotation(compileStageMap(STAGE_MAPS[6]), 1)).toBe(0);
  });
  it("서쪽·북쪽으로 나가면 180·270", () => {
    expect(spawnRotation(mk([c(13, 2), c(6, 2)]))).toBe(180);
    expect(spawnRotation(mk([c(4, 7), c(4, 3)]))).toBe(270);
  });
  it("Stage 4 첫 칸 = 직선 세로(회전 90), Stage 5 기지 칸은 안쪽 직선(가로)이며 gate 표식", () => {
    const t4 = computePathTiles(compileStageMap(STAGE_MAPS[3]));
    expect(t4[0]).toMatchObject({ kind: "spawn", base: "straight", rotation: 90 });
    const t5 = computePathTiles(compileStageMap(STAGE_MAPS[4]));
    expect(t5[t5.length - 1]).toMatchObject({ kind: "gate", base: "straight", rotation: 0, col: 10, row: 3 });
  });
});
