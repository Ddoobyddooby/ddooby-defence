// GOLD-01 — 실제 수치(GAME_CONTENT) 골든 시나리오의 **고정 명령 스크립트**.
// B1·B2 스크립트는 검증 봇(src/game/balance/bots.ts)이 승인 수치에서 낸 명령을 한 번 기록해 그대로 저장한 것이다.
// 테스트가 봇을 다시 돌려 만들지 않는다 — 봇·자리 점수 함수가 바뀌어도 골든은 흔들리지 않는다(스크립트를 의도적으로 고칠 때만 바뀐다).
// 틱 규칙은 core 시나리오와 같다: tick 은 "그 틱의 1단계에 적용될 명령"(= completedTick + 1 일 때 접수).
export interface Cmd {
  readonly tick: number;
  readonly kind: "build" | "upgrade" | "sell" | "setTargeting" | "startWave";
  readonly payload: unknown;
}
const build = (tick: number, towerType: string, col: number, row: number): Cmd => ({ tick, kind: "build", payload: { towerType, tile: { col, row } } });
const upgrade = (tick: number, towerId: number): Cmd => ({ tick, kind: "upgrade", payload: { towerId } });
const sell = (tick: number, towerId: number): Cmd => ({ tick, kind: "sell", payload: { towerId } });
const target = (tick: number, towerId: number, mode: string): Cmd => ({ tick, kind: "setTargeting", payload: { towerId, mode } });
const startWave = (tick: number): Cmd => ({ tick, kind: "startWave", payload: {} });

/** G1: 스테이지 1, 균형 봇(B1) 기록. 승리, 4489틱. */
export const G1_S1_B1: readonly Cmd[] = [
  build(1, "archer", 8, 2),
  build(1, "frost", 9, 2),
  build(1196, "mage", 9, 3),
  build(2061, "ballista", 7, 3),
  build(2895, "archer", 8, 3),
  build(3330, "frost", 4, 5),
  upgrade(3477, 1),
  upgrade(3696, 2),
  upgrade(4136, 3),
];

/** G2: 스테이지 2, 균형 봇(B1) 기록. 승리, 5474틱. */
export const G2_S2_B1: readonly Cmd[] = [
  build(1, "archer", 9, 4),
  build(1, "frost", 9, 2),
  build(813, "mage", 8, 4),
  build(2065, "ballista", 7, 2),
  build(2295, "archer", 8, 2),
  build(2736, "frost", 8, 5),
  upgrade(2835, 1),
  upgrade(3383, 2),
  upgrade(3434, 3),
  upgrade(3938, 4),
  upgrade(4173, 5),
  upgrade(4339, 6),
  upgrade(4817, 1),
  upgrade(5039, 2),
  upgrade(5427, 3),
];

/** G3: 스테이지 3, 균형 봇(B1) 기록. 승리, 6195틱. */
export const G3_S3_B1: readonly Cmd[] = [
  build(1, "archer", 3, 4),
  build(1, "frost", 3, 3),
  build(1206, "mage", 7, 4),
  build(2059, "ballista", 8, 3),
  build(2410, "archer", 7, 3),
  build(2741, "frost", 10, 4),
  upgrade(3168, 1),
  upgrade(3492, 2),
  upgrade(3528, 3),
  upgrade(3964, 4),
  upgrade(4039, 5),
  upgrade(4143, 6),
  upgrade(4317, 1),
  upgrade(4587, 2),
  upgrade(4796, 3),
  upgrade(4912, 4),
  upgrade(5283, 5),
  upgrade(5349, 6),
  upgrade(5446, 1),
  upgrade(5518, 2),
  upgrade(5826, 3),
  upgrade(6110, 4),
];

/** G4: 스테이지 3, 초보 봇(B2) 기록. 패배, 3268틱. */
export const G4_S3_B2: readonly Cmd[] = [
  build(1, "archer", 4, 0),
  build(1131, "archer", 2, 0),
  build(1556, "archer", 10, 1),
  build(1958, "archer", 7, 1),
  build(2308, "archer", 11, 1),
  build(3045, "archer", 7, 7),
];

/** G6: 스테이지 4, 균형 봇(B1) 기록. 승리, 5280틱. */
export const G6_S4_B1: readonly Cmd[] = [
  build(1, "archer", 4, 3),
  build(1, "frost", 10, 4),
  build(940, "mage", 6, 3),
  build(1612, "ballista", 6, 4),
  build(1801, "archer", 7, 4),
  build(2109, "frost", 7, 3),
  upgrade(2249, 1),
  upgrade(2396, 2),
  upgrade(3013, 3),
  upgrade(3100, 4),
  upgrade(3101, 5),
  upgrade(3440, 6),
  upgrade(3608, 1),
  upgrade(3789, 2),
  upgrade(4037, 3),
  upgrade(4151, 4),
  upgrade(4454, 5),
  upgrade(4524, 6),
  upgrade(4647, 1),
  upgrade(4756, 2),
  upgrade(5125, 3),
];

/** G7: 스테이지 5, 균형 봇(B1) 기록. 승리, 6600틱. */
export const G7_S5_B1: readonly Cmd[] = [
  build(1, "archer", 4, 4),
  build(1, "frost", 3, 4),
  build(1074, "mage", 3, 5),
  build(1605, "ballista", 5, 4),
  build(1874, "archer", 9, 4),
  build(2112, "frost", 3, 2),
  upgrade(2446, 1),
  upgrade(2501, 2),
  upgrade(3154, 3),
  upgrade(3266, 4),
  upgrade(3321, 5),
  upgrade(3408, 6),
  upgrade(3659, 1),
  upgrade(3786, 2),
  upgrade(4177, 3),
  upgrade(4432, 4),
  upgrade(4518, 5),
  upgrade(4597, 6),
  upgrade(4730, 1),
  upgrade(4844, 2),
  upgrade(5035, 3),
  upgrade(5234, 4),
  upgrade(5691, 5),
  upgrade(5891, 6),
];

/**
 * G5: 스테이지 1, 손으로 쓴 혼합 스크립트(조기 시작·전투 중 설치/강화·준비 중 판매·타깃 변경·전투 중 판매 거부). 승리, 6026틱.
 * 웨이브 1 을 조기 시작(틱 2)한 뒤, 웨이브 2 를 조기 시작(틱 1100)하고, 웨이브 3 준비 구간(틱 1703~2002)을 일부러 기다려 그 안에서 판매·설치·강화·타깃 변경을 한다.
 * 틱 1250 의 sell 은 전투 중이라 wrongPhase 로 거부된다(의도). 구간 경계는 GRID-01(14×8, 2026-12-04)의 Stage 1 맵 기준으로 다시 맞췄다.
 */
export const G5_S1_MIXED: readonly Cmd[] = [
  build(1, "archer", 12, 3), build(1, "frost", 13, 3), startWave(2),
  // 웨이브 2: 조기 시작 직후 전투 중 설치, 전투 중 타깃 변경, 전투 중 판매 시도(거부)
  build(1100, "mage", 13, 4), startWave(1100), target(1200, 1, "strong"), sell(1250, 2),
  // 웨이브 3 준비(틱 1703~2002): 판매(환급)·설치·강화·타깃 변경, 시작은 자동
  sell(1750, 3), build(1760, "ballista", 12, 4), upgrade(1790, 1), target(1800, 4, "close"),
  target(2500, 1, "last"),
  // 웨이브 4 준비(틱 2685~2984): 설치. 웨이브 4 전투: 강화·타깃 변경. 웨이브 5 준비(틱 3924~4223): 판매·강화·타깃 변경. 웨이브 5 전투: 강화·설치
  build(2700, "frost", 4, 6),
  upgrade(3600, 1), target(3700, 5, "first"),
  sell(3950, 4), upgrade(3960, 2), target(4000, 2, "first"), upgrade(4300, 1), build(4400, "archer", 12, 5),
];

/** G8: 스테이지 6, 균형 봇(B1) 기록. 패배, 3617틱. */
export const G8_S6_B1: readonly Cmd[] = [
  build(1, "archer", 6, 3),
  build(1, "frost", 3, 6),
  build(1, "mage", 10, 6),
  build(1089, "ballista", 6, 4),
  build(1431, "archer", 7, 4),
  build(1693, "frost", 3, 5),
  upgrade(1875, 1),
  upgrade(2114, 2),
  upgrade(2352, 3),
  upgrade(2514, 4),
  upgrade(2850, 5),
  upgrade(2949, 6),
  upgrade(3302, 1),
  upgrade(3469, 2),
];

/** G9: 스테이지 7, 균형 봇(B1) 기록. 패배, 1357틱. */
export const G9_S7_B1: readonly Cmd[] = [
  build(1, "archer", 9, 3),
  build(1, "frost", 11, 3),
  build(1, "mage", 11, 4),
];

/** G10: 스테이지 8, 균형 봇(B1) 기록. 승리, 3710틱. */
export const G10_S8_B1: readonly Cmd[] = [
  build(1, "archer", 4, 3),
  build(1, "frost", 11, 3),
  build(1, "mage", 4, 5),
  build(735, "ballista", 5, 4),
  build(1211, "archer", 4, 4),
  build(1475, "frost", 11, 5),
  upgrade(1691, 1),
  upgrade(1823, 2),
  upgrade(2162, 3),
  upgrade(2379, 4),
  upgrade(2456, 5),
  upgrade(2572, 6),
  upgrade(2719, 1),
  upgrade(2917, 2),
  upgrade(2949, 3),
  upgrade(3269, 4),
  upgrade(3361, 5),
  upgrade(3501, 6),
];
