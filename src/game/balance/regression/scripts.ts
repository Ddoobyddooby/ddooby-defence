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

/** G1: 스테이지 1, 균형 봇(B1) 기록. 승리, 4967틱. */
export const G1_S1_B1: readonly Cmd[] = [
  build(1, "archer", 8, 2),
  build(1, "frost", 9, 2),
  build(1196, "mage", 9, 3),
  build(2153, "ballista", 7, 3),
  build(2990, "archer", 8, 3),
  build(3088, "frost", 4, 5),
  upgrade(3633, 1),
  upgrade(3889, 2),
  upgrade(4018, 3),
  upgrade(4763, 4),
];

/** G2: 스테이지 2, 균형 봇(B1) 기록. 승리, 5719틱. */
export const G2_S2_B1: readonly Cmd[] = [
  build(1, "archer", 9, 4),
  build(1, "frost", 9, 2),
  build(1039, "mage", 8, 4),
  build(2442, "ballista", 7, 2),
  build(2524, "archer", 8, 2),
  build(3021, "frost", 8, 5),
  upgrade(3599, 1),
  upgrade(3663, 2),
  upgrade(4078, 3),
  upgrade(4335, 4),
  upgrade(4533, 5),
  upgrade(4583, 6),
  upgrade(5109, 1),
  upgrade(5359, 2),
  upgrade(5711, 3),
];

/** G3: 스테이지 3, 균형 봇(B1) 기록. 승리, 6016틱. */
export const G3_S3_B1: readonly Cmd[] = [
  build(1, "archer", 3, 4),
  build(1, "frost", 3, 3),
  build(635, "mage", 7, 4),
  build(1624, "ballista", 8, 3),
  build(1989, "archer", 7, 3),
  build(2426, "frost", 10, 4),
  upgrade(2630, 1),
  upgrade(3020, 2),
  upgrade(3425, 3),
  upgrade(3781, 4),
  upgrade(3853, 5),
  upgrade(3936, 6),
  upgrade(4070, 1),
  upgrade(4245, 2),
  upgrade(4514, 3),
  upgrade(4768, 4),
  upgrade(5019, 5),
  upgrade(5160, 6),
  upgrade(5252, 1),
  upgrade(5341, 2),
  upgrade(5580, 3),
  upgrade(5883, 4),
];

/** G4: 스테이지 3, 초보 봇(B2) 기록. 패배, 3258틱. */
export const G4_S3_B2: readonly Cmd[] = [
  build(1, "archer", 4, 0),
  build(2, "archer", 2, 0),
  build(1131, "archer", 10, 1),
  build(1635, "archer", 7, 1),
  build(1977, "archer", 11, 1),
  build(2525, "archer", 7, 7),
];

/** G6: 스테이지 4, 균형 봇(B1) 기록. 승리, 5416틱. */
export const G6_S4_B1: readonly Cmd[] = [
  build(1, "archer", 4, 3),
  build(1, "frost", 10, 4),
  build(1018, "mage", 6, 3),
  build(1802, "ballista", 6, 4),
  build(1929, "archer", 7, 4),
  build(2358, "frost", 7, 3),
  upgrade(2472, 1),
  upgrade(2871, 2),
  upgrade(3185, 3),
  upgrade(3231, 4),
  upgrade(3511, 5),
  upgrade(3626, 6),
  upgrade(3806, 1),
  upgrade(4014, 2),
  upgrade(4205, 3),
  upgrade(4496, 4),
  upgrade(4600, 5),
  upgrade(4684, 6),
  upgrade(4791, 1),
  upgrade(4969, 2),
  upgrade(5323, 3),
];

/** G7: 스테이지 5, 균형 봇(B1) 기록. 승리, 6632틱. */
export const G7_S5_B1: readonly Cmd[] = [
  build(1, "archer", 4, 4),
  build(1, "frost", 3, 4),
  build(1227, "mage", 3, 5),
  build(1750, "ballista", 5, 4),
  build(1975, "archer", 9, 4),
  build(2257, "frost", 3, 2),
  upgrade(2565, 1),
  upgrade(2591, 2),
  upgrade(3275, 3),
  upgrade(3381, 4),
  upgrade(3440, 5),
  upgrade(3532, 6),
  upgrade(3786, 1),
  upgrade(3872, 2),
  upgrade(4299, 3),
  upgrade(4533, 4),
  upgrade(4618, 5),
  upgrade(4697, 6),
  upgrade(4820, 1),
  upgrade(4946, 2),
  upgrade(5118, 3),
  upgrade(5293, 4),
  upgrade(5750, 5),
  upgrade(5964, 6),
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
  // 웨이브 3 준비(틱 1821~2120): 판매(환급)·설치·강화·타깃 변경, 시작은 자동
  sell(1850, 3), build(1860, "ballista", 12, 4), upgrade(1890, 1), target(1900, 4, "close"),
  target(2500, 1, "last"),
  // 웨이브 4 준비(틱 2942~3241): 설치. 웨이브 4 전투(3242~4020): 강화·타깃 변경. 웨이브 5 준비(4021~4320): 판매·강화·타깃 변경. 웨이브 5 전투(4321~): 강화·설치
  build(3000, "frost", 4, 6),
  upgrade(3600, 1), target(3700, 5, "first"),
  sell(4200, 4), upgrade(4210, 2), target(4220, 2, "first"), upgrade(4600, 1), build(4700, "archer", 12, 5),
];

/** G8: 스테이지 6, 균형 봇(B1) 기록. 승리, 4847틱. */
export const G8_S6_B1: readonly Cmd[] = [
  build(1, "archer", 6, 3),
  build(1, "frost", 3, 6),
  build(1, "mage", 10, 6),
  build(1153, "ballista", 6, 4),
  build(1588, "archer", 7, 4),
  build(1842, "frost", 3, 5),
  upgrade(2001, 1),
  upgrade(2300, 2),
  upgrade(2542, 3),
  upgrade(2717, 4),
  upgrade(2992, 5),
  upgrade(2993, 6),
  upgrade(3354, 1),
  upgrade(3481, 2),
  upgrade(3727, 3),
  upgrade(3819, 4),
  upgrade(4075, 5),
  upgrade(4242, 6),
  upgrade(4350, 1),
  upgrade(4455, 2),
];

/** G9: 스테이지 7, 균형 봇(B1) 기록. 승리, 4968틱. */
export const G9_S7_B1: readonly Cmd[] = [
  build(1, "archer", 9, 3),
  build(1, "frost", 11, 3),
  build(598, "mage", 11, 4),
  build(1304, "ballista", 8, 3),
  build(1749, "archer", 9, 2),
  build(1948, "frost", 11, 2),
  upgrade(2035, 1),
  upgrade(2278, 2),
  upgrade(2398, 3),
  upgrade(2739, 4),
  upgrade(2818, 5),
  upgrade(2936, 6),
  upgrade(3227, 1),
  upgrade(3339, 2),
  upgrade(3768, 3),
  upgrade(3880, 4),
  upgrade(3964, 5),
  upgrade(4077, 6),
  upgrade(4175, 1),
  upgrade(4579, 2),
  upgrade(4703, 3),
  upgrade(4802, 4),
  upgrade(4879, 5),
];

/** G10: 스테이지 8, 균형 봇(B1) 기록. 승리, 4840틱. */
export const G10_S8_B1: readonly Cmd[] = [
  build(1, "archer", 4, 3),
  build(1, "frost", 11, 3),
  build(1, "mage", 4, 5),
  build(948, "ballista", 5, 4),
  build(1442, "archer", 4, 4),
  build(1773, "frost", 11, 5),
  upgrade(1774, 1),
  upgrade(2136, 2),
  upgrade(2380, 3),
  upgrade(2551, 4),
  upgrade(2770, 5),
  upgrade(2915, 6),
  upgrade(3046, 1),
  upgrade(3136, 2),
  upgrade(3536, 3),
  upgrade(3781, 4),
  upgrade(3856, 5),
  upgrade(3973, 6),
  upgrade(4122, 1),
  upgrade(4298, 2),
];
