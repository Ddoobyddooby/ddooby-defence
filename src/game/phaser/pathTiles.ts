// ART-03 — 길 타일 자동 배치(순수 함수). 맵의 경로 칸마다 어떤 그림을 어느 방향으로 깔지 계산한다. 난수 없음(결정적).
// 규격 기준 방향(docs/ART-SPEC.md 3.1): straight = 왼쪽→오른쪽(가로), corner = 왼쪽에서 들어와 아래로 나감. 회전은 시계 방향.
import { GRID_COLS, type Cell } from "../core/grid";
import type { CompiledStageMap } from "../core/map/stageMap";

export type PathTileBase = "straight" | "corner" | "tee";
export type PathTileKind = PathTileBase | "spawn" | "gate";
export type Rotation = 0 | 90 | 180 | 270;
type Dir = "N" | "E" | "S" | "W";

export interface PathTile {
  readonly col: number;
  readonly row: number;
  /** 출발 칸 = spawn, 기지 칸 = gate(투명 그림이라 아래에 base 길 타일을 함께 깐다), 나머지 = straight|corner|tee. */
  readonly kind: PathTileKind;
  /** 아래에 까는 길 그림(직선·모퉁이·T자). 모든 경로 칸에 있다. */
  readonly base: PathTileBase;
  /** base 그림의 시계 방향 회전. */
  readonly rotation: Rotation;
  /** 길이 이어진 방향들(경로 합집합 기준, N·E·S·W 순). 끝 칸은 하나뿐. */
  readonly conn: readonly Dir[];
  /** kind 가 spawn 이면 그 출발 칸에서 길이 나가는 방향에 맞춘 생성 그림 회전. */
  readonly spawnRotation?: Rotation;
}

const OPP: Readonly<Record<Dir, Dir>> = { N: "S", S: "N", E: "W", W: "E" };
const CW: Readonly<Record<Dir, Dir>> = { N: "E", E: "S", S: "W", W: "N" };
const ORDER: readonly Dir[] = ["N", "E", "S", "W"];

function dirTo(a: Cell, b: Cell): Dir {
  if (b.col > a.col) return "E";
  if (b.col < a.col) return "W";
  return b.row > a.row ? "S" : "N";
}

const key = (a: Dir, b: Dir): string => [a, b].sort().join("");

/** corner 기준(W,S)을 시계 방향으로 돌린 연결 쌍 → 회전각. */
const CORNER_ROT: Readonly<Record<string, Rotation>> = (() => {
  const out: Record<string, Rotation> = {};
  let pair: [Dir, Dir] = ["W", "S"];
  for (const r of [0, 90, 180, 270] as const) {
    out[key(pair[0], pair[1])] = r;
    pair = [CW[pair[0]], CW[pair[1]]];
  }
  return out;
})();

/** tee 기준(왼쪽·오른쪽·아래로 열림 = 북쪽만 막힘)을 시계 방향으로 돌린 "막힌 방향" → 회전각. */
const TEE_ROT: Readonly<Record<Dir, Rotation>> = { N: 0, E: 90, S: 180, W: 270 };

const rotOfDir = (d: Dir): Rotation => (d === "E" ? 0 : d === "S" ? 90 : d === "W" ? 180 : 270);

/**
 * 경로 칸(모든 경로의 합집합)마다 길 타일(종류·회전). 길이 이어진 방향은 어떤 경로에서든 연속한 칸으로 정한다.
 * 이웃이 하나뿐인 끝 칸은 반대 방향으로도 이어진다고 보고 직선, 둘이면 직선·모퉁이, 셋이면 T자(SIM-CONTRACT 10.3). 출발점마다 spawn.
 */
export function computePathTiles(map: CompiledStageMap): PathTile[] {
  const connOf = new Map<number, Set<Dir>>();
  const add = (a: Cell, b: Cell): void => {
    const k = a.row * GRID_COLS + a.col;
    if (!connOf.has(k)) connOf.set(k, new Set());
    connOf.get(k)!.add(dirTo(a, b));
  };
  for (const r of map.routes) {
    for (let i = 0; i < r.pathCells.length; i++) {
      if (i > 0) add(r.pathCells[i], r.pathCells[i - 1]);
      if (i < r.pathCells.length - 1) add(r.pathCells[i], r.pathCells[i + 1]);
    }
  }
  const spawnOut = new Map<number, Dir>(); // 출발 칸 → 길이 나가는 방향(경로 번호가 작은 경로 우선)
  for (const r of map.routes) {
    const k = r.pathCells[0].row * GRID_COLS + r.pathCells[0].col;
    if (!spawnOut.has(k)) spawnOut.set(k, dirTo(r.pathCells[0], r.pathCells[1]));
  }
  const gate = map.pathCells[map.pathCells.length - 1];
  const gateKeyIdx = gate.row * GRID_COLS + gate.col;
  return map.pathCellsUnion.map((c) => {
    const k = c.row * GRID_COLS + c.col;
    const set = connOf.get(k) ?? new Set<Dir>();
    const conn = ORDER.filter((d) => set.has(d));
    let base: PathTileBase;
    let rotation: Rotation;
    if (conn.length === 3) {
      base = "tee";
      rotation = TEE_ROT[ORDER.find((d) => !set.has(d)) as Dir];
    } else {
      const two: Dir[] = conn.length === 1 ? [conn[0], OPP[conn[0]]] : [conn[0], conn[1]];
      const [a, b] = two;
      if (a === OPP[b]) {
        base = "straight";
        rotation = a === "E" || a === "W" ? 0 : 90;
      } else {
        base = "corner";
        rotation = CORNER_ROT[key(a, b)];
      }
    }
    const kind: PathTileKind = spawnOut.has(k) ? "spawn" : k === gateKeyIdx ? "gate" : base;
    const out = spawnOut.get(k);
    return out === undefined ? { col: c.col, row: c.row, kind, base, rotation, conn } : { col: c.col, row: c.row, kind, base, rotation, conn, spawnRotation: rotOfDir(out) };
  });
}

/** 길 한 칸을 그릴 그림 조각들(회전 포함). tee 그림이 없으면 직선+모퉁이를 겹쳐 T자를 만든다. 그릴 그림이 없으면 빈 목록(도형 대체). */
export function pathSprites(t: PathTile, has: (base: PathTileBase) => boolean): { base: PathTileBase; rotation: Rotation }[] {
  if (t.base !== "tee") return has(t.base) ? [{ base: t.base, rotation: t.rotation }] : [];
  if (has("tee")) return [{ base: "tee", rotation: t.rotation }];
  if (!has("straight") || !has("corner")) return [];
  // 막히지 않은 세 방향: 마주 보는 두 방향(가로 또는 세로)이 "통과선", 나머지 하나가 줄기.
  const set = new Set(t.conn);
  const through: [Dir, Dir] = set.has("E") && set.has("W") ? ["E", "W"] : ["N", "S"];
  const stem = t.conn.find((d) => d !== through[0] && d !== through[1]) as Dir;
  const bend = through[0]; // 줄기와 이어 줄 한쪽 통과 방향(어느 쪽이든 겹치면 T자)
  return [
    { base: "straight", rotation: through[0] === "E" || through[0] === "W" ? 0 : 90 },
    { base: "corner", rotation: CORNER_ROT[key(stem, bend)] },
  ];
}

/** 바닥 변형 1~3: 칸 좌표의 정수 해시로만 정한다(같은 칸은 항상 같은 변형, 주기 무늬 없음, 난수 없음). */
export function groundVariant(col: number, row: number): 1 | 2 | 3 {
  let h = (Math.imul(col + 1, 73856093) ^ Math.imul(row + 1, 19349663)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  return ((h % 3) + 1) as 1 | 2 | 3;
}

/**
 * 생성 지점 그림의 회전. 그림은 "왼쪽 가장자리에서 오른쪽(동쪽)으로 길이 나가는" 방향 기준(규격 3.1)이라
 * 첫 칸에서 둘째 칸으로 가는 방향에 맞춰 시계 방향으로 돌린다(동 0, 남 90, 서 180, 북 270). 예: Stage 4 는 위쪽 가장자리에서 아래로 들어와 90.
 */
export function spawnRotation(map: CompiledStageMap, routeIndex = 0): Rotation {
  const [a, b] = map.routes[routeIndex].pathCells;
  const d = dirTo(a, b);
  return d === "E" ? 0 : d === "S" ? 90 : d === "W" ? 180 : 270;
}
