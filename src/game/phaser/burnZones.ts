// BURN-01 — 마법 불꽃 장판 렌더 계산(순수 함수, 시각 전용). 장판은 코어 상태(스냅샷 burnZones)이고, 여기서는 화면 위치·크기·투명도만 정한다.
// 깜빡임은 animMs(일시정지에서 멈추는 시각 시계)로만 움직이고, 만료 직전(남은 수명의 마지막 35%)에는 흐려진다.
import type { SnapBurnZone } from "../session/types";
import { screenX, screenY, toPx, type MapGeometry } from "./draw";

export interface BurnZoneVisual {
  readonly x: number;
  readonly y: number;
  /** 장판 지름(px) = 폭발 반경 × 2 × 깜빡임 배율. */
  readonly size: number;
  readonly alpha: number;
}

/** 수명의 마지막 이 비율에서 흐려진다. */
export const FADE_FRACTION = 0.35;

export function burnZoneVisual(zone: SnapBurnZone, tick: number, animMs: number, geo: MapGeometry): BurnZoneVisual {
  const life = Math.max(1, zone.expireTick - zone.startTick);
  const remaining = Math.max(0, zone.expireTick - tick);
  const fade = Math.min(1, remaining / (life * FADE_FRACTION));
  const wave = Math.sin(animMs * 0.018 + zone.zoneId * 1.7);
  const base = toPx(geo, zone.radiusMt) * 2;
  return {
    x: screenX(geo, zone.x),
    y: screenY(geo, zone.y),
    size: base * (1 + 0.04 * wave),
    alpha: fade * (0.8 + 0.2 * wave),
  };
}
