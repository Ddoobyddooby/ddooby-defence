// GRID-01(2026-12-04): 격자 18×10 → 14×8, 맵 8개 교체. MAP-01 후보 맵 데이터 (SIM-CONTRACT 10.2, 사용자 승인 2026-11-24 — 수치 아님, BAL-01에서 재검토 가능).
// 순수 TS 데이터: framework import·결정성 금지 규칙 적용 대상(eslint.config.mjs).
import type { StageMap } from "../core/map/stageMap";

const w = (col: number, row: number) => ({ col, row });

export const STAGE_MAPS: readonly StageMap[] = [
  {
    stageId: "stage-1-meadow-outpost",
    waypoints: [w(0, 1), w(11, 1), w(11, 4), w(2, 4), w(2, 7), w(13, 7)],
    reservedCells: [],
  },
  {
    stageId: "stage-2-snowfall-pass",
    waypoints: [w(0, 1), w(11, 1), w(11, 3), w(6, 3), w(6, 6), w(13, 6)],
    reservedCells: [],
  },
  {
    stageId: "stage-3-dusk-ruins",
    waypoints: [w(0, 7), w(1, 7), w(1, 1), w(5, 1), w(5, 6), w(9, 6), w(9, 2), w(12, 2), w(12, 5), w(13, 5)],
    reservedCells: [],
  },
  // STAGE-45(2026-11-27, 사용자 결정): Stage 4 설원 테마 — 위쪽 가장자리에서 진입하는 빗살 경로(32칸).
  {
    stageId: "stage-4-frozen-ridge",
    waypoints: [w(2, 0), w(2, 6), w(5, 6), w(5, 1), w(8, 1), w(8, 6), w(11, 6), w(11, 2), w(13, 2)],
    reservedCells: [],
  },
  // Stage 5 폐허 테마 — 바깥을 도는 나선, 기지가 맵 안쪽(12,4)에 있다(41칸).
  {
    stageId: "stage-5-fallen-citadel",
    waypoints: [w(0, 1), w(12, 1), w(12, 6), w(1, 6), w(1, 3), w(10, 3)],
    reservedCells: [],
  },
  // MAP-02(2026-12-02, 사용자 승인 후보 SIM-CONTRACT 10.3.1): 갈림길·여러 입구 맵. extraRoutes 가 있으면 경로 번호 r = 0(waypoints), 1.. (extraRoutes).
  // Stage 6 사막 — 한 출발점에서 갈라졌다 합류하는 두 길(위·아래 우회).
  {
    stageId: "stage-6-sand-oasis",
    waypoints: [w(0, 7), w(2, 7), w(2, 4), w(4, 4), w(4, 1), w(9, 1), w(9, 4), w(11, 4), w(11, 7), w(13, 7)],
    extraRoutes: [[w(0, 7), w(2, 7), w(2, 4), w(4, 4), w(4, 6), w(9, 6), w(9, 4), w(11, 4), w(11, 7), w(13, 7)]],
    reservedCells: [],
  },
  // Stage 7 화산 — 입구 2곳(위·아래)에서 들어와 중간에서 합쳐 기지로.
  {
    stageId: "stage-7-ember-road",
    waypoints: [w(0, 1), w(7, 1), w(7, 4), w(10, 4), w(10, 1), w(12, 1), w(12, 6), w(10, 6)],
    extraRoutes: [[w(0, 6), w(4, 6), w(4, 4), w(10, 4), w(10, 1), w(12, 1), w(12, 6), w(10, 6)]],
    reservedCells: [],
  },
  // Stage 8 어둠의 숲 — 같은 출발점에서 갈라져 기지에서만 다시 만난다.
  {
    stageId: "stage-8-whisper-wood",
    waypoints: [w(0, 4), w(2, 4), w(2, 1), w(6, 1), w(6, 3), w(10, 3), w(10, 1), w(13, 1), w(13, 4)],
    extraRoutes: [[w(0, 4), w(2, 4), w(2, 7), w(6, 7), w(6, 5), w(10, 5), w(10, 7), w(13, 7), w(13, 4)]],
    reservedCells: [],
  },
];
