// GOLD-01 — 실제 수치(GAME_CONTENT, bal-02-v1) 골든 시나리오의 **고정 명령 스크립트**.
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

/** G1: 스테이지 1, 균형 봇(B1) 기록. 승리, 4953틱. */
export const G1_S1_B1: readonly Cmd[] = [
  build(1, "archer", 12, 3),
  build(1, "frost", 13, 3),
  build(1276, "mage", 13, 4),
  build(2186, "ballista", 11, 4),
  build(3112, "archer", 12, 4),
  build(3566, "frost", 4, 6),
  upgrade(3769, 1),
  upgrade(4018, 2),
  upgrade(4515, 3),
];

/** G2: 스테이지 2, 균형 봇(B1) 기록. 승리, 6533틱. */
export const G2_S2_B1: readonly Cmd[] = [
  build(1, "archer", 11, 3),
  build(1, "frost", 12, 2),
  build(743, "mage", 10, 6),
  build(2272, "ballista", 11, 5),
  build(2572, "archer", 11, 6),
  build(3061, "frost", 12, 3),
  upgrade(3168, 1),
  upgrade(3885, 2),
  upgrade(3893, 3),
  upgrade(4561, 4),
  upgrade(4948, 5),
  upgrade(5144, 6),
  upgrade(5792, 1),
  upgrade(6065, 2),
  upgrade(6415, 3),
];

/** G3: 스테이지 3, 균형 봇(B1) 기록. 승리, 6879틱. */
export const G3_S3_B1: readonly Cmd[] = [
  build(1, "archer", 13, 6),
  build(1, "frost", 13, 5),
  build(1306, "mage", 14, 5),
  build(2108, "ballista", 11, 5),
  build(2257, "archer", 4, 3),
  build(3041, "frost", 14, 4),
  upgrade(3675, 1),
  upgrade(3804, 2),
  upgrade(3848, 3),
  upgrade(4335, 4),
  upgrade(4433, 5),
  upgrade(4585, 6),
  upgrade(4745, 1),
  upgrade(4907, 2),
  upgrade(5197, 3),
  upgrade(5357, 4),
  upgrade(5830, 5),
  upgrade(5901, 6),
  upgrade(6011, 1),
  upgrade(6098, 2),
  upgrade(6526, 3),
  upgrade(6756, 4),
];

/** G4: 스테이지 3, 초보 봇(B2) 기록. 패배, 3663틱. */
export const G4_S3_B2: readonly Cmd[] = [
  build(1, "archer", 15, 2),
  build(1251, "archer", 17, 4),
  build(1827, "archer", 12, 2),
  build(2204, "archer", 1, 7),
  build(2850, "archer", 10, 2),
];

/** G6: 스테이지 4, 균형 봇(B1) 기록. 승리, 5494틱. */
export const G6_S4_B1: readonly Cmd[] = [
  build(1, "archer", 5, 4),
  build(1, "frost", 9, 4),
  build(846, "mage", 5, 5),
  build(1467, "ballista", 9, 6),
  build(1647, "archer", 9, 5),
  build(1772, "frost", 13, 5),
  upgrade(2127, 1),
  upgrade(2308, 2),
  upgrade(2683, 3),
  upgrade(3313, 4),
  upgrade(3321, 5),
  upgrade(3543, 6),
  upgrade(3742, 1),
  upgrade(3902, 2),
  upgrade(4144, 3),
  upgrade(4392, 4),
  upgrade(4606, 5),
  upgrade(4719, 6),
  upgrade(4833, 1),
  upgrade(4949, 2),
  upgrade(5252, 3),
];

/** G7: 스테이지 5, 균형 봇(B1) 기록. 승리, 7105틱. */
export const G7_S5_B1: readonly Cmd[] = [
  build(1, "archer", 4, 6),
  build(1, "frost", 3, 6),
  build(1479, "mage", 3, 3),
  build(2158, "ballista", 5, 5),
  build(2297, "archer", 4, 3),
  build(2522, "frost", 2, 6),
  upgrade(2799, 1),
  upgrade(3143, 2),
  upgrade(3458, 3),
  upgrade(3608, 4),
  upgrade(3667, 5),
  upgrade(3736, 6),
  upgrade(4362, 1),
  upgrade(4626, 2),
  upgrade(4946, 3),
  upgrade(5093, 4),
  upgrade(5152, 5),
  upgrade(5229, 6),
  upgrade(5308, 1),
  upgrade(5396, 2),
  upgrade(5622, 3),
  upgrade(6185, 4),
  upgrade(6473, 5),
  upgrade(6590, 6),
];

/**
 * G5: 스테이지 1, 손으로 쓴 혼합 스크립트(조기 시작·전투 중 설치/강화·준비 중 판매·타깃 변경·전투 중 판매 거부). 승리, 4687틱.
 * 앞부분은 B4(균형+조기 시작) 기록에서 가져왔고, 웨이브 3 준비 구간(틱 1407~1707)을 일부러 기다려 그 안에서 판매·강화·타깃 변경을 한다.
 * 틱 950 의 sell 은 전투 중이라 wrongPhase 로 거부된다(의도).
 */
export const G5_S1_MIXED: readonly Cmd[] = [
  build(1, "archer", 12, 3), build(1, "frost", 13, 3), startWave(2),
  // 웨이브 2: 조기 시작 직후 전투 중 설치, 전투 중 타깃 변경, 전투 중 판매 시도(거부)
  build(797, "mage", 13, 4), startWave(797), target(900, 1, "strong"), sell(950, 2),
  // 웨이브 3 준비(1407~1707): 설치·판매(환급)·강화·타깃 변경, 시작은 자동
  build(1450, "ballista", 11, 4), sell(1460, 3), upgrade(1490, 1), target(1500, 4, "close"),
  target(2000, 1, "last"),
  // 웨이브 4 준비: 설치. 웨이브 5 준비: 강화 2건·타깃 변경·판매. 웨이브 5 전투: 타깃 변경·강화·설치
  build(2400, "frost", 4, 6),
  upgrade(3400, 1), upgrade(3500, 2), target(3550, 5, "first"),
  sell(3700, 4), target(3800, 2, "first"), upgrade(4200, 1), build(4300, "archer", 12, 4),
];

/** G8: 스테이지 6, 균형 봇(B1) 기록. 승리, 5145틱. */
export const G8_S6_B1: readonly Cmd[] = [
  build(1, "archer", 3, 6),
  build(1, "frost", 14, 6),
  build(1, "mage", 4, 6),
  build(851, "ballista", 8, 4),
  build(1090, "archer", 13, 6),
  build(1573, "frost", 4, 5),
  upgrade(1689, 1),
  upgrade(1978, 2),
  upgrade(2282, 3),
  upgrade(2466, 4),
  upgrade(2520, 5),
  upgrade(3162, 6),
  upgrade(3163, 1),
  upgrade(3490, 2),
  upgrade(3650, 3),
  upgrade(3764, 4),
  upgrade(4033, 5),
  upgrade(4080, 6),
  upgrade(4395, 1),
  upgrade(4535, 2),
  upgrade(4652, 3),
];

/** G9: 스테이지 7, 균형 봇(B1) 기록. 승리, 6397틱. */
export const G9_S7_B1: readonly Cmd[] = [
  build(1, "archer", 14, 4),
  build(1, "frost", 14, 3),
  build(1, "mage", 15, 3),
  build(1456, "ballista", 13, 5),
  build(1747, "archer", 15, 4),
  build(2188, "frost", 14, 2),
  upgrade(2298, 1),
  upgrade(2443, 2),
  upgrade(2574, 3),
  upgrade(2648, 4),
  upgrade(2691, 5),
  upgrade(2805, 6),
  upgrade(2964, 1),
  upgrade(3158, 2),
  upgrade(3570, 3),
  upgrade(3741, 4),
  upgrade(3847, 5),
  upgrade(3985, 6),
  upgrade(4287, 1),
  upgrade(4797, 2),
  upgrade(4950, 3),
  upgrade(5175, 4),
  upgrade(5299, 5),
  upgrade(5341, 6),
];

/** G10: 스테이지 8, 균형 봇(B1) 기록. 승리, 6039틱. */
export const G10_S8_B1: readonly Cmd[] = [
  build(1, "archer", 4, 3),
  build(1, "frost", 3, 6),
  build(1, "mage", 13, 3),
  build(1169, "ballista", 5, 5),
  build(1741, "archer", 4, 6),
  build(1979, "frost", 13, 6),
  upgrade(2370, 1),
  upgrade(2574, 2),
  upgrade(3524, 3),
  upgrade(3844, 4),
  upgrade(3947, 5),
  upgrade(4101, 6),
  upgrade(4260, 1),
  upgrade(4729, 2),
  upgrade(5042, 3),
  upgrade(5277, 4),
  upgrade(5447, 5),
  upgrade(5726, 6),
];
