// BURN-01 — 장판 렌더 계산: 위치·크기 매핑, 만료 직전 흐려짐, 깜빡임 범위, 일시정지(animMs 고정) 시 정지.
import { describe, expect, it } from "vitest";
import type { SnapBurnZone } from "../session/types";
import { burnZoneVisual, FADE_FRACTION } from "./burnZones";

const geo = { originX: 10, originY: 20, tile: 40 };
const zone: SnapBurnZone = { zoneId: 3, towerId: 1, x: 2500, y: 1500, radiusMt: 1500, startTick: 11, expireTick: 51 }; // 수명 40틱

describe("burnZoneVisual", () => {
  it("위치 = 칸 좌표(mt → px, 맵 오프셋 포함), 지름 ≈ 반경×2 (깜빡임 ±4%)", () => {
    const v = burnZoneVisual(zone, 20, 0, geo);
    expect(v.x).toBe(10 + 2.5 * 40);
    expect(v.y).toBe(20 + 1.5 * 40);
    const d = 1.5 * 40 * 2;
    expect(v.size).toBeGreaterThanOrEqual(d * 0.96 - 1e-9);
    expect(v.size).toBeLessThanOrEqual(d * 1.04 + 1e-9);
  });
  it("수명 대부분은 선명하고, 마지막 35%부터 선형으로 흐려져 만료 틱에는 0", () => {
    const at = (tick: number): number => burnZoneVisual(zone, tick, 0, geo).alpha;
    const fadeStart = zone.expireTick - 40 * FADE_FRACTION; // 51 − 14 = 37
    expect(at(20)).toBeGreaterThan(0.55); // 깜빡임 하한 0.6 근처(0.8−0.2)
    expect(at(Math.ceil(fadeStart) - 1)).toBeGreaterThan(at(zone.expireTick - 3));
    expect(at(zone.expireTick - 3)).toBeGreaterThan(at(zone.expireTick - 1));
    expect(at(zone.expireTick)).toBe(0);
  });
  it("깜빡임은 animMs 로만 변하고 범위(알파 0.6~1.0, 지름 ±4%)를 벗어나지 않는다; animMs 가 같으면 결과 같음(일시정지)", () => {
    for (let ms = 0; ms < 3000; ms += 37) {
      const v = burnZoneVisual(zone, 15, ms, geo);
      expect(v.alpha).toBeGreaterThanOrEqual(0.6 - 1e-9);
      expect(v.alpha).toBeLessThanOrEqual(1 + 1e-9);
    }
    expect(burnZoneVisual(zone, 15, 123, geo)).toEqual(burnZoneVisual(zone, 15, 123, geo));
    expect(burnZoneVisual(zone, 15, 0, geo).alpha).not.toBe(burnZoneVisual(zone, 15, 100, geo).alpha);
  });
  it("장판마다 위상이 달라 깜빡임이 겹쳐 보이지 않는다(zoneId)", () => {
    const other = { ...zone, zoneId: 4 };
    expect(burnZoneVisual(zone, 15, 50, geo).alpha).not.toBe(burnZoneVisual(other, 15, 50, geo).alpha);
  });
});
