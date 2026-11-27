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

/** G1: 스테이지 1, 균형 봇(B1) 기록. 승리, 5114틱. */
export const G1_S1_B1: readonly Cmd[] = [
  build(1, "archer", 12, 3),
  build(1, "frost", 13, 3),
  build(1276, "mage", 13, 4),
  build(2229, "ballista", 11, 4),
  build(3181, "archer", 12, 4),
  build(3635, "frost", 4, 6),
  upgrade(3868, 1),
  upgrade(4138, 2),
  upgrade(4635, 3),
];

/** G2: 스테이지 2, 균형 봇(B1) 기록. 승리, 6804틱. */
export const G2_S2_B1: readonly Cmd[] = [
  build(1, "archer", 11, 3),
  build(1, "frost", 12, 2),
  build(743, "mage", 10, 6),
  build(2334, "ballista", 11, 5),
  build(2705, "archer", 11, 6),
  build(3194, "frost", 12, 3),
  upgrade(3318, 1),
  upgrade(4018, 2),
  upgrade(4046, 3),
  upgrade(4722, 4),
  upgrade(5137, 5),
  upgrade(5350, 6),
  upgrade(5998, 1),
  upgrade(6273, 2),
  upgrade(6690, 3),
];

/** G3: 스테이지 3, 균형 봇(B1) 기록. 승리, 6907틱. */
export const G3_S3_B1: readonly Cmd[] = [
  build(1, "archer", 13, 6),
  build(1, "frost", 13, 5),
  build(1, "mage", 14, 5),
  build(1188, "ballista", 11, 5),
  build(1787, "archer", 4, 3),
  build(2090, "frost", 14, 4),
  upgrade(2565, 1),
  upgrade(2889, 2),
  upgrade(3572, 3),
  upgrade(3697, 4),
  upgrade(3698, 5),
  upgrade(4193, 6),
  upgrade(4400, 1),
  upgrade(4615, 2),
  upgrade(4886, 3),
  upgrade(5193, 4),
  upgrade(5333, 5),
  upgrade(5774, 6),
  upgrade(5934, 1),
  upgrade(6072, 2),
  upgrade(6186, 3),
  upgrade(6622, 4),
  upgrade(6882, 5),
];

/** G4: 스테이지 3, 초보 봇(B2) 기록. 패배, 5403틱. */
export const G4_S3_B2: readonly Cmd[] = [
  build(1, "archer", 15, 2),
  build(2, "archer", 17, 4),
  build(3, "archer", 12, 2),
  build(1251, "archer", 1, 7),
  build(1880, "archer", 10, 2),
  build(2146, "archer", 3, 7),
  build(2736, "archer", 9, 2),
  build(3356, "archer", 13, 8),
  build(3973, "archer", 11, 8),
  build(4258, "archer", 14, 8),
  build(4422, "archer", 8, 8),
  build(4626, "archer", 17, 3),
  build(4743, "archer", 6, 6),
  build(5026, "archer", 2, 0),
  build(5354, "archer", 8, 2),
];

/** G6: 스테이지 4, 균형 봇(B1) 기록. 승리, 5383틱. */
export const G6_S4_B1: readonly Cmd[] = [
  build(1, "archer", 5, 4),
  build(1, "frost", 9, 4),
  build(1, "mage", 5, 5),
  build(904, "ballista", 9, 6),
  build(1225, "archer", 9, 5),
  build(1478, "frost", 13, 5),
  upgrade(1684, 1),
  upgrade(1825, 2),
  upgrade(2239, 3),
  upgrade(2402, 4),
  upgrade(2704, 5),
  upgrade(2959, 6),
  upgrade(3135, 1),
  upgrade(3501, 2),
  upgrade(3781, 3),
  upgrade(3976, 4),
  upgrade(4246, 5),
  upgrade(4247, 6),
  upgrade(4617, 1),
  upgrade(4727, 2),
  upgrade(4863, 3),
  upgrade(5242, 4),
];

/** G7: 스테이지 5, 균형 봇(B1) 기록. 승리, 7557틱. */
export const G7_S5_B1: readonly Cmd[] = [
  build(1, "archer", 4, 6),
  build(1, "frost", 3, 6),
  build(1, "mage", 3, 3),
  build(1340, "ballista", 5, 5),
  build(1856, "archer", 4, 3),
  build(2050, "frost", 2, 6),
  upgrade(2171, 1),
  upgrade(2375, 2),
  upgrade(2832, 3),
  upgrade(2878, 4),
  upgrade(3303, 5),
  upgrade(3412, 6),
  upgrade(3781, 1),
  upgrade(4141, 2),
  upgrade(4464, 3),
  upgrade(4807, 4),
  upgrade(4981, 5),
  upgrade(5084, 6),
  upgrade(5223, 1),
  upgrade(5392, 2),
  upgrade(5588, 3),
  upgrade(5838, 4),
  upgrade(6156, 5),
  upgrade(6499, 6),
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
