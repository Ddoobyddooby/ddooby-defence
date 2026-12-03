import { describe, expect, it } from "vitest";
import { GRID_COLS, GRID_ROWS, isInsideGrid } from "./grid";

describe("grid", () => {
  it("is 14 columns by 8 rows", () => {
    expect([GRID_COLS, GRID_ROWS]).toEqual([14, 8]);
  });

  it("accepts the four corner cells", () => {
    for (const cell of [
      { col: 0, row: 0 },
      { col: 13, row: 0 },
      { col: 0, row: 7 },
      { col: 13, row: 7 },
    ]) {
      expect(isInsideGrid(cell)).toBe(true);
    }
  });

  it("rejects cells just outside the edges and non-integer cells", () => {
    for (const cell of [
      { col: -1, row: 0 },
      { col: 14, row: 0 },
      { col: 0, row: -1 },
      { col: 0, row: 8 },
      { col: 0.5, row: 0 },
      { col: Number.NaN, row: 0 },
    ]) {
      expect(isInsideGrid(cell)).toBe(false);
    }
  });
});
