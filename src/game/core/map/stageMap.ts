// MAP-01 — 맵 기하 (SIM-CONTRACT 10절). 순수 정수 계산, 입력 오류는 필드 경로가 담긴 예외로 보고하고 자동 보정하지 않는다.
import { GRID_COLS, GRID_ROWS, type Cell } from "../grid";
import { assertSafeInteger } from "../sim/intmath";

/** 칸 한 변 길이(mt). 칸 중심 = (col×1000+500, row×1000+500). */
export const CELL_MT = 1000;

export interface StageMap {
  readonly stageId: string;
  /** 가로·세로 직선 구간만. 첫 waypoint=출발점(가장자리), 마지막=기지. */
  readonly waypoints: readonly Cell[];
  /** 장식 등 추가 설치 불가 칸(기본 빈 목록). */
  readonly reservedCells: readonly Cell[];
  /** 추가 경로(MAP-02, SIM-CONTRACT 10.3). 없거나 빈 목록이면 경로는 `waypoints` 하나뿐이다(Stage 1~5). */
  readonly extraRoutes?: readonly (readonly Cell[])[];
}

/** 경로 수 기술 상한(10.3). */
export const MAX_ROUTES = 3;

export interface PointMt {
  readonly x: number;
  readonly y: number;
}

/** 검증·파생을 마친 경로 하나. */
export interface CompiledRoute {
  readonly waypoints: readonly Cell[];
  /** 출발→기지 순서의 경로 칸(양 끝 포함, 이 경로 안에서는 중복 없음). */
  readonly pathCells: readonly Cell[];
  /** 경로 총길이 = (경로 칸 수 − 1) × 1000. */
  readonly pathLengthMt: number;
  /** 각 waypoint 의 진행도(mt). 길이 = waypoints.length. */
  readonly waypointProgressMt: readonly number[];
}

/** 검증·파생을 마친 맵. compileStageMap 으로만 만든다. 최상위 waypoints·pathCells·pathLengthMt·waypointProgressMt 는 경로 0 의 값(기존 소비자 호환). */
export interface CompiledStageMap extends CompiledRoute {
  readonly stageId: string;
  readonly reservedCells: readonly Cell[];
  /** 경로 목록 [경로 0, ...추가 경로]. 길이 ≥ 1, ≤ MAX_ROUTES. */
  readonly routes: readonly CompiledRoute[];
  /** 모든 경로 칸의 합집합(중복 없음, 경로 순서·칸 순서로 처음 나온 순). */
  readonly pathCellsUnion: readonly Cell[];
  /** 모든 경로 ∪ reservedCells 의 칸 인덱스(row×GRID_COLS+col). */
  readonly blocked: ReadonlySet<number>;
}

export class MapValidationError extends Error {
  readonly field: string;
  constructor(field: string, message: string) {
    super(`${field}: ${message}`);
    this.name = "MapValidationError";
    this.field = field;
  }
}

export function cellIndex(cell: Cell): number {
  return cell.row * GRID_COLS + cell.col;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function parseCell(v: unknown, field: string): Cell {
  if (!isRecord(v)) throw new MapValidationError(field, "칸 객체가 아님");
  const { col, row } = v;
  if (typeof col !== "number" || !Number.isSafeInteger(col)) throw new MapValidationError(`${field}.col`, `정수가 아님 (${String(col)})`);
  if (typeof row !== "number" || !Number.isSafeInteger(row)) throw new MapValidationError(`${field}.row`, `정수가 아님 (${String(row)})`);
  if (col < 0 || col >= GRID_COLS) throw new MapValidationError(`${field}.col`, `격자 밖 (0..${GRID_COLS - 1}): ${col}`);
  if (row < 0 || row >= GRID_ROWS) throw new MapValidationError(`${field}.row`, `격자 밖 (0..${GRID_ROWS - 1}): ${row}`);
  return { col: col + 0, row: row + 0 };
}

/** 0..length−1 을 직접 순회: 배열 hole(sparse)도 `name[i]` 필드 경로의 오류로 거부한다(필터·보정 없음). */
function parseCells(arr: readonly unknown[], name: string): Cell[] {
  const out: Cell[] = [];
  for (let i = 0; i < arr.length; i++) {
    if (!Object.prototype.hasOwnProperty.call(arr, i)) throw new MapValidationError(`${name}[${i}]`, "배열 구멍(요소 없음)");
    out.push(parseCell(arr[i], `${name}[${i}]`));
  }
  return out;
}

function sign(n: number): number {
  return n > 0 ? 1 : n < 0 ? -1 : 0;
}

/** 경로 하나의 10.1 검증과 파생. `name` 은 오류 필드 접두(경로 0 은 "waypoints", 추가 경로는 "extraRoutes[i]"). */
function compileRoute(rawWp: unknown, name: string): { route: CompiledRoute; seen: Map<number, number> } {
  if (!Array.isArray(rawWp)) throw new MapValidationError(name, "배열이 아님");
  if (rawWp.length < 2) throw new MapValidationError(name, `2개 이상 필요 (${rawWp.length})`);
  const waypoints = parseCells(rawWp, name);

  const start = waypoints[0];
  const onEdge = start.col === 0 || start.col === GRID_COLS - 1 || start.row === 0 || start.row === GRID_ROWS - 1;
  if (!onEdge) throw new MapValidationError(`${name}[0]`, `출발점은 격자 가장자리 칸이어야 함 (${start.col},${start.row})`);

  // 구간 방향 검증 + 경로 칸 전개(꺾임 칸은 한 번만).
  const pathCells: Cell[] = [start];
  const seen = new Map<number, number>([[cellIndex(start), 0]]);
  const waypointProgressMt: number[] = [0];
  let prevDir: { dc: number; dr: number } | null = null;
  for (let i = 1; i < waypoints.length; i++) {
    const a = waypoints[i - 1];
    const b = waypoints[i];
    const field = `${name}[${i}]`;
    const dcTotal = b.col - a.col;
    const drTotal = b.row - a.row;
    if (dcTotal === 0 && drTotal === 0) throw new MapValidationError(field, `길이 0 구간 (${a.col},${a.row})`);
    if (dcTotal !== 0 && drTotal !== 0) throw new MapValidationError(field, `대각 구간 (${a.col},${a.row})→(${b.col},${b.row})`);
    const dir = { dc: sign(dcTotal), dr: sign(drTotal) };
    if (prevDir !== null && prevDir.dc === dir.dc && prevDir.dr === dir.dr) {
      throw new MapValidationError(`${name}[${i - 1}]`, "같은 방향으로 이어지는 불필요한 중간 waypoint");
    }
    prevDir = dir;
    const steps = Math.abs(dcTotal) + Math.abs(drTotal);
    for (let s = 1; s <= steps; s++) {
      const cell = { col: a.col + dir.dc * s, row: a.row + dir.dr * s };
      const idx = cellIndex(cell);
      if (seen.has(idx)) throw new MapValidationError(field, `경로 칸 중복 (${cell.col},${cell.row}) — 교차 또는 되돌아감`);
      seen.set(idx, pathCells.length);
      pathCells.push(cell);
    }
    waypointProgressMt.push((pathCells.length - 1) * CELL_MT);
  }

  // 맞닿은 통로: 경로 순서상 2 이상 떨어진 두 칸이 상하좌우로 붙으면 오류(연속 칸·꺾임 칸은 순서 차 1이라 제외).
  for (let i = 0; i < pathCells.length; i++) {
    const c = pathCells[i];
    for (const [dc, dr] of [[1, 0], [0, 1]] as const) {
      if (c.col + dc >= GRID_COLS || c.row + dr >= GRID_ROWS) continue;
      const j = seen.get(cellIndex({ col: c.col + dc, row: c.row + dr }));
      if (j !== undefined && Math.abs(i - j) > 1) {
        throw new MapValidationError(name, `통로가 맞닿음: (${c.col},${c.row})와 (${c.col + dc},${c.row + dr})`);
      }
    }
  }
  return { route: { waypoints, pathCells, pathLengthMt: (pathCells.length - 1) * CELL_MT, waypointProgressMt }, seen };
}

/** 경로 사이 규칙(10.3): 같은 기지, 동일 경로 금지, 공유 칸은 공통 앞·뒷부분만, 합집합 맞닿음, 차수 ≤ 3. */
function validateRouteSet(routes: readonly CompiledRoute[]): { union: Cell[]; unionIndex: Set<number> } {
  const base = routes[0].pathCells[routes[0].pathCells.length - 1];
  for (let r = 1; r < routes.length; r++) {
    const cells = routes[r].pathCells;
    const last = cells[cells.length - 1];
    if (last.col !== base.col || last.row !== base.row) throw new MapValidationError(`extraRoutes[${r - 1}]`, `기지 칸이 경로 0 과 다름 (${last.col},${last.row}) ≠ (${base.col},${base.row})`);
  }
  const key = (c: Cell): number => cellIndex(c);
  for (let a = 0; a < routes.length; a++) {
    for (let b = a + 1; b < routes.length; b++) {
      const A = routes[a].pathCells.map(key);
      const B = routes[b].pathCells.map(key);
      const field = `extraRoutes[${b - 1}]`;
      if (A.length === B.length && A.every((v, i) => v === B[i])) throw new MapValidationError(field, `경로 ${a} 와 완전히 같은 경로`);
      let prefix = 0;
      while (prefix < A.length && prefix < B.length && A[prefix] === B[prefix]) prefix++;
      let suffix = 0;
      while (suffix < A.length && suffix < B.length && A[A.length - 1 - suffix] === B[B.length - 1 - suffix]) suffix++;
      const posInB = new Map<number, number>(B.map((v, i) => [v, i]));
      A.forEach((v, i) => {
        const j = posInB.get(v);
        if (j === undefined) return;
        const inPrefix = i === j && i < prefix;
        const inSuffix = A.length - 1 - i === B.length - 1 - j && A.length - 1 - i < suffix;
        if (!inPrefix && !inSuffix) {
          throw new MapValidationError(field, `경로 ${a} 와 공통 앞부분·뒷부분이 아닌 곳에서 칸을 공유(교차): (${routes[a].pathCells[i].col},${routes[a].pathCells[i].row})`);
        }
      });
    }
  }
  // 합집합과 연속(경로 안에서 이어진) 칸 쌍.
  const union: Cell[] = [];
  const unionIndex = new Set<number>();
  const edges = new Set<string>();
  const edgeKey = (x: number, y: number): string => (x < y ? `${x}-${y}` : `${y}-${x}`);
  for (const r of routes) {
    r.pathCells.forEach((c, i) => {
      const k = key(c);
      if (!unionIndex.has(k)) {
        unionIndex.add(k);
        union.push(c);
      }
      if (i > 0) edges.add(edgeKey(key(r.pathCells[i - 1]), k));
    });
  }
  for (const c of union) {
    let degree = 0;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nc = c.col + dc;
      const nr = c.row + dr;
      if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
      const nk = nr * GRID_COLS + nc;
      if (!unionIndex.has(nk)) continue;
      degree++;
      if (!edges.has(edgeKey(key(c), nk))) throw new MapValidationError("extraRoutes", `통로가 맞닿음: (${c.col},${c.row})와 (${nc},${nr})`);
    }
    if (degree > 3) throw new MapValidationError("extraRoutes", `한 칸의 이웃 경로 칸이 3개를 넘음(십자): (${c.col},${c.row})`);
  }
  return { union, unionIndex };
}

/** 입력을 검증하고 경로 칸·길이·설치 불가 집합을 파생한다. 오류는 MapValidationError(field). */
export function compileStageMap(input: unknown): CompiledStageMap {
  if (!isRecord(input)) throw new MapValidationError("map", "객체가 아님");
  const { stageId } = input;
  if (typeof stageId !== "string" || stageId.length === 0) throw new MapValidationError("stageId", "비어 있지 않은 문자열이어야 함");

  const first = compileRoute(input.waypoints, "waypoints");
  const routes: CompiledRoute[] = [first.route];
  const rawExtra = input.extraRoutes;
  if (rawExtra !== undefined) {
    if (!Array.isArray(rawExtra)) throw new MapValidationError("extraRoutes", "배열이 아님");
    if (rawExtra.length + 1 > MAX_ROUTES) throw new MapValidationError("extraRoutes", `경로는 ${MAX_ROUTES}개까지 (추가 ${rawExtra.length}개)`);
    for (let i = 0; i < rawExtra.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(rawExtra, i)) throw new MapValidationError(`extraRoutes[${i}]`, "배열 구멍(요소 없음)");
      routes.push(compileRoute(rawExtra[i], `extraRoutes[${i}]`).route);
    }
  }
  const { union, unionIndex } = routes.length === 1 ? { union: first.route.pathCells as Cell[], unionIndex: new Set<number>(first.seen.keys()) } : validateRouteSet(routes);

  const rawReserved = input.reservedCells;
  if (!Array.isArray(rawReserved)) throw new MapValidationError("reservedCells", "배열이 아님");
  const reservedCells = parseCells(rawReserved, "reservedCells");
  const blocked = new Set<number>(unionIndex);
  reservedCells.forEach((c, i) => {
    const idx = cellIndex(c);
    if (blocked.has(idx)) {
      const onPath = unionIndex.has(idx);
      throw new MapValidationError(`reservedCells[${i}]`, `${onPath ? "경로 칸과 겹침" : "중복"} (${c.col},${c.row})`);
    }
    blocked.add(idx);
  });

  return { stageId, ...first.route, reservedCells, routes, pathCellsUnion: union, blocked };
}

/** 설치 가능 칸 수(경로·reservedCells 제외). */
export function buildableCellCount(map: CompiledStageMap): number {
  return GRID_COLS * GRID_ROWS - map.blocked.size;
}

/** 격자 안, 경로·reservedCells 아님, 점유(occupied: 칸 인덱스 집합) 아님 → true. 격자 밖·비정수 칸은 false. */
export function isBuildable(map: CompiledStageMap, cell: Cell, occupied: ReadonlySet<number>): boolean {
  if (!Number.isSafeInteger(cell.col) || !Number.isSafeInteger(cell.row)) return false;
  if (cell.col < 0 || cell.col >= GRID_COLS || cell.row < 0 || cell.row >= GRID_ROWS) return false;
  const idx = cellIndex(cell);
  return !map.blocked.has(idx) && !occupied.has(idx);
}

/**
 * 경로 진행도(mt) → 위치(mt). 0 → 출발 칸 중심, 경로 길이 → 기지 칸 중심. `routeIndex` 생략 = 경로 0.
 * 음수·비정수는 오류(RangeError/TypeError). 경로 길이 초과는 기지 칸 중심으로 고정(틱 말미 초과 이동분 허용).
 */
export function progressToPosition(map: CompiledStageMap, pathProgress: number, routeIndex = 0): PointMt {
  assertSafeInteger(pathProgress, "pathProgress");
  if (pathProgress < 0) throw new RangeError(`pathProgress: 음수 불가 (${pathProgress})`);
  const route = map.routes[routeIndex];
  if (route === undefined) throw new RangeError(`routeIndex: 경로 없음 (${routeIndex})`);
  const p = pathProgress > route.pathLengthMt ? route.pathLengthMt : pathProgress;
  const last = route.waypoints.length - 1;
  let i = 1;
  while (i < last && p > route.waypointProgressMt[i]) i++;
  const a = route.waypoints[i - 1];
  const b = route.waypoints[i];
  const segStart = route.waypointProgressMt[i - 1];
  // 구간 길이(mt) = 칸 수 × 1000 이고 진행도도 mt 이므로 선형 보간의 비율이 1:1 → 반올림 없이 정확한 정수.
  const offset = p - segStart;
  const dc = sign(b.col - a.col);
  const dr = sign(b.row - a.row);
  return { x: a.col * CELL_MT + CELL_MT / 2 + dc * offset, y: a.row * CELL_MT + CELL_MT / 2 + dr * offset };
}
