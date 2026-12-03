// 순수 TypeScript 게임 코어: next / react / phaser import 금지 (eslint.config.mjs에서 강제).
// SPEC 1·2절 [확정]: 14열×8행 (GRID-01, 2026-12-04: 18×10 에서 변경) 정사각 논리 타일.

export const GRID_COLS = 14;
export const GRID_ROWS = 8;

export interface Cell {
  readonly col: number;
  readonly row: number;
}

export function isInsideGrid({ col, row }: Cell): boolean {
  return (
    Number.isInteger(col) &&
    Number.isInteger(row) &&
    col >= 0 &&
    col < GRID_COLS &&
    row >= 0 &&
    row < GRID_ROWS
  );
}
