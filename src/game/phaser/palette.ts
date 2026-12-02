// 단순 도형 자리표시 색 (UI-CONTRACT 8절, DESIGN.md 시안 색감). 실제 스프라이트·최종 색은 후속 디자인 태스크가 교체한다.
import { themeOf } from "./assets";
import type { EnemyType, TowerType, TraitType } from "../core/content/types";

export interface StagePalette {
  readonly letterbox: number;
  readonly ground: number;
  readonly groundAlt: number;
  readonly path: number;
  readonly pathEdge: number;
  readonly grid: number;
  readonly gridAlpha: number;
  readonly start: number;
  readonly gate: number;
  readonly gateDark: number;
}

/** 테마별(초원·설원·폐허·사막·화산·어둠의 숲): 잔디 초록·황토 길 / 눈 흰색·회청 길 / 어두운 석재·밝은 석판 길. Stage 4·5 는 설원·폐허를 재사용. */
export const STAGE_PALETTES: readonly StagePalette[] = [
  { letterbox: 0x16251a, ground: 0x4f8a3e, groundAlt: 0x57954a, path: 0xc9a165, pathEdge: 0xa88347, grid: 0xffffff, gridAlpha: 0.1, start: 0xf4e3a1, gate: 0x2f9e9a, gateDark: 0x23343a },
  { letterbox: 0x1b2430, ground: 0xe9f0f5, groundAlt: 0xdde7ef, path: 0x7d93a8, pathEdge: 0x62788d, grid: 0x34506a, gridAlpha: 0.12, start: 0xcfe3f2, gate: 0x2f9e9a, gateDark: 0x23343a },
  { letterbox: 0x0e0d14, ground: 0x2f2d3a, groundAlt: 0x35333f, path: 0xb9b4a3, pathEdge: 0x948f7e, grid: 0xffffff, gridAlpha: 0.07, start: 0xe7c97a, gate: 0x2f9e9a, gateDark: 0x15171c },
  // STAGE-68 새 테마(그림이 오기 전 도형 대체): 사막 오아시스 / 화산 / 어둠의 숲.
  { letterbox: 0x2a2114, ground: 0xdcc58b, groundAlt: 0xd3bb7e, path: 0x9a6f3f, pathEdge: 0x7c5830, grid: 0x5a4524, gridAlpha: 0.12, start: 0xfff0b8, gate: 0x2f9e9a, gateDark: 0x3a2a1a },
  { letterbox: 0x120a09, ground: 0x2b1f1d, groundAlt: 0x33252a, path: 0x6a4a3d, pathEdge: 0xe0642a, grid: 0xff7a3d, gridAlpha: 0.1, start: 0xffb04a, gate: 0x2f9e9a, gateDark: 0x1a1111 },
  { letterbox: 0x0b0a14, ground: 0x2a2342, groundAlt: 0x302848, path: 0x7a6a8c, pathEdge: 0x5c4d70, grid: 0xcbb8ff, gridAlpha: 0.08, start: 0xd8c8ff, gate: 0x2f9e9a, gateDark: 0x14111f },
];
/** 팔레트는 그림 테마를 따른다(Stage 4 = 설원, Stage 5 = 폐허). */
export const paletteOf = (stageIndex: number): StagePalette => STAGE_PALETTES[themeOf(stageIndex)];

export const TOWER_COLORS: Readonly<Record<TowerType, number>> = { archer: 0xe0b341, ballista: 0xc8473d, mage: 0x8e5fd0, frost: 0x6cc4e8 };
export const ENEMY_COLORS: Readonly<Record<EnemyType, number>> = { normal: 0xe8e0c8, fast: 0xc99a5b, heavy: 0x6b8f4e, swarm: 0xa3c94a };
/** 한 마리의 지름 비율(타일 대비 반지름): 군집형 작게·중장형 크게. */
export const ENEMY_RADIUS: Readonly<Record<EnemyType, number>> = { normal: 0.24, fast: 0.2, heavy: 0.33, swarm: 0.15 };
export const TRAIT_COLORS: Readonly<Record<TraitType, number>> = { controlResistance: 0x4aa3ff, hpBoost: 0xff5a4f, speedBoost: 0xffd23f };

export const UI_COLORS = {
  rangeFill: 0xffffff,
  rangeStroke: 0xffffff,
  placeOk: 0x58d36a,
  placeBad: 0xe5534b,
  select: 0xfff1a8,
  hpBack: 0x1a1a1a,
  hpHigh: 0x58d36a,
  hpLow: 0xe5534b,
  slowRing: 0xbfe9ff,
  frostHit: 0xe8f7ff,
  explosion: 0xb98cf0,
  /** 불꽃 장판(BURN-01) 대체 도형: 주황 반투명 채움·밝은 테두리. */
  burnFill: 0xff8a2a,
  burnEdge: 0xffc14d,
  flash: 0xff6b5f,
} as const;
