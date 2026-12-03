// 게임 콘텐츠 수치 bal-05-v1(후보, GRID-01 14×8 재조정: 사용자 실기기 승인 대기). 이전 단계 bal-04-v1(후보). Stage 1~3·타워·적·특성·경제 값은 bal-01-v1 **사용자 승인 2026-11-26**(BAL-01) 그대로, Stage 4·5(STAGE-45)는 bal-02-v1 **사용자 승인 2026-11-27**, 불꽃 장판·초기 골드 S3~S5 는 bal-03-v1(BURN-01, 사용자 승인 2026-12-02), Stage 6~8(STAGE-68)은 bal-04-v1, 14×8 격자로 짧아진 경로에 맞춘 재조정은 bal-05-v1(마법탑 건설 비용 150→160, S1·S3~S8 웨이브·S3 초기 골드·S5 기지 HP, docs/BALANCE.md 8.3).
// 검증 봇(src/game/balance) 통과 기준 BALX-01~11 + 사용자 실기기 플레이(docs/BALANCE.md 8.1·8.2).
// 값을 바꾸면 contentVersion 을 올리고 BALANCE.md 9절에 기록, 사용자 재승인을 받는다.
// 맵(STAGE_MAPS)은 승인된 MAP-01 그대로. 조정 이력은 docs/balance/ 보고서 끝.
import type { ContentBundle, WaveDef, WaveRole } from "../core/content/types";
import { STAGE_MAPS } from "./stageMaps";

type Trait = "controlResistance" | "hpBoost" | "speedBoost" | null;
type Enemy = "normal" | "fast" | "heavy" | "swarm";

const s = (startMs: number, intervalMs: number, count: number, enemyType: Enemy, trait: Trait = null) => ({ startMs, intervalMs, count, enemyType, trait });

const ROLES: readonly WaveRole[] = ["basic", "focus", "newMix", "complex", "finale"];
const wave = (i: number, prepMs: number, clearReward: number, segments: ReturnType<typeof s>[]): WaveDef => ({ waveIndex: i + 1, role: ROLES[i], prepMs, clearReward, segments });

// Stage 1: 일반·고속 중심, 5개 웨이브 전체에 적 4종·특성 3종이 모두 등장(11.3 등장 조건).
const STAGE1_WAVES: WaveDef[] = [
  wave(0, 24000, 60, [s(0, 2500, 7, "normal")]),
  wave(1, 15000, 70, [s(0, 2500, 5, "fast"), s(3000, 2300, 3, "fast", "speedBoost"), s(8000, 3000, 4, "normal"), s(21000, 2000, 2, "normal")]),
  wave(2, 15000, 80, [s(0, 5500, 2, "heavy", "hpBoost"), s(2000, 500, 8, "swarm"), s(23500, 2000, 2, "normal")]),
  wave(3, 15000, 90, [s(0, 1400, 9, "normal", "controlResistance"), s(1500, 1700, 5, "fast"), s(4000, 2800, 2, "heavy"), s(24000, 2000, 2, "normal")]),
  wave(4, 15000, 130, [s(0, 3500, 3, "heavy", "hpBoost"), s(1000, 400, 8, "swarm"), s(6000, 1200, 5, "normal", "controlResistance"), s(25000, 2000, 2, "normal")]),
];
// Stage 2: 중장형·경량 군집형 강조.
const STAGE2_WAVES: WaveDef[] = [
  wave(0, 15000, 60, [s(0, 1400, 10, "normal")]),
  wave(1, 15000, 70, [s(0, 3000, 6, "heavy"), s(1000, 500, 11, "swarm")]),
  wave(2, 15000, 80, [s(0, 700, 11, "fast", "speedBoost"), s(2000, 2500, 4, "heavy", "hpBoost")]),
  wave(3, 15000, 90, [s(0, 300, 20, "swarm", "controlResistance"), s(2000, 2800, 6, "heavy")]),
  wave(4, 15000, 140, [s(0, 2200, 8, "heavy", "hpBoost"), s(500, 300, 25, "swarm"), s(5000, 900, 12, "normal", "controlResistance")]),
];
// Stage 3: 굽이가 많은 경로에서 종합 활용.
const STAGE3_WAVES: WaveDef[] = [
  wave(0, 15000, 65, [s(0, 1500, 8, "normal"), s(2000, 1500, 8, "fast")]),
  wave(1, 8000, 75, [s(0, 2200, 15, "fast", "speedBoost")]),
  wave(2, 8000, 90, [s(0, 1100, 8, "heavy", "hpBoost"), s(1000, 300, 20, "swarm"), s(10500, 250, 20, "swarm")]),
  wave(3, 8000, 100, [s(0, 550, 30, "normal", "controlResistance"), s(1000, 550, 23, "fast"), s(5000, 1200, 12, "heavy")]),
  wave(4, 8000, 170, [s(0, 950, 20, "heavy", "hpBoost"), s(500, 250, 55, "swarm", "controlResistance"), s(5000, 400, 27, "fast", "speedBoost")]),
];

// Stage 4(설원 테마, 고속형·속도 강화 특화): 빠른 적 러시. 길이 위에서 들어와 빗살로 꺾인다(36칸).
const STAGE4_WAVES: WaveDef[] = [
  wave(0, 15000, 70, [s(0, 2600, 11, "fast")]),
  wave(1, 8000, 80, [s(0, 1000, 18, "fast", "speedBoost"), s(8500, 250, 20, "swarm")]),
  wave(2, 8000, 95, [s(0, 800, 20, "fast", "speedBoost"), s(2000, 1800, 8, "heavy", "hpBoost")]),
  wave(3, 8000, 110, [s(0, 500, 30, "fast"), s(1000, 1500, 8, "heavy"), s(5000, 900, 14, "normal", "controlResistance")]),
  wave(4, 8000, 190, [s(0, 400, 40, "fast", "speedBoost"), s(1000, 200, 40, "swarm"), s(4000, 1200, 14, "heavy", "hpBoost")]),
];
// Stage 5(폐허 테마, 중장형·체력 강화·제어 저항 특화): 단단한 적 물량. 바깥을 도는 나선(54칸), 기지가 안쪽.
const STAGE5_WAVES: WaveDef[] = [
  wave(0, 15000, 75, [s(0, 1200, 8, "normal")]),
  wave(1, 8000, 85, [s(0, 2000, 3, "heavy"), s(2000, 500, 24, "fast", "speedBoost"), s(3000, 700, 14, "normal"), s(6000, 150, 30, "swarm")]),
  wave(2, 8000, 100, [s(0, 2000, 6, "heavy", "controlResistance"), s(1000, 800, 20, "normal"), s(7000, 150, 80, "swarm")]),
  wave(3, 8000, 115, [s(0, 1500, 7, "heavy", "hpBoost"), s(1000, 600, 64, "fast", "speedBoost"), s(1000, 600, 40, "normal", "controlResistance")]),
  wave(4, 8000, 200, [s(0, 2000, 5, "heavy", "hpBoost"), s(500, 2000, 5, "heavy", "controlResistance"), s(3000, 250, 140, "swarm"), s(7000, 700, 44, "fast", "speedBoost")]),
];

// Stage 6(사막 오아시스, 고속형+군집형 특화·갈림길 양쪽으로 분산): 빠른 적과 군집이 두 길로 나뉘어 들어온다.
const STAGE6_WAVES: WaveDef[] = [
  wave(0, 20000, 70, [s(0, 1800, 9, "normal"), s(2000, 3000, 5, "fast")]),
  wave(1, 12000, 80, [s(0, 1000, 14, "fast", "speedBoost"), s(12000, 200, 22, "swarm")]),
  wave(2, 10000, 95, [s(0, 700, 18, "fast"), s(1000, 2500, 3, "heavy", "hpBoost"), s(8000, 200, 27, "swarm")]),
  wave(3, 8000, 110, [s(0, 600, 27, "fast", "speedBoost"), s(1000, 800, 14, "normal", "controlResistance"), s(11500, 150, 32, "swarm")]),
  wave(4, 8000, 190, [s(0, 500, 32, "fast", "speedBoost"), s(1000, 2000, 5, "heavy", "hpBoost"), s(4000, 150, 45, "swarm"), s(12000, 150, 27, "swarm")]),
];
// Stage 7(화산길, 중장형+제어 저항 특화·합류 후 길목 압박): 단단한 적이 두 입구에서 들어와 하나의 길로 합쳐진다.
const STAGE7_WAVES: WaveDef[] = [
  wave(0, 15000, 75, [s(0, 3000, 2, "heavy"), s(1000, 1000, 13, "normal"), s(3000, 1500, 9, "fast")]),
  wave(1, 8000, 85, [s(0, 700, 18, "normal", "controlResistance"), s(1000, 800, 11, "fast", "speedBoost"), s(9000, 150, 30, "swarm"), s(2000, 3000, 3, "heavy")]),
  wave(2, 8000, 100, [s(0, 1800, 4, "heavy", "hpBoost"), s(1000, 500, 20, "fast", "speedBoost"), s(2000, 700, 11, "normal", "controlResistance")]),
  wave(3, 8000, 120, [s(0, 1500, 6, "heavy", "controlResistance"), s(3000, 150, 56, "swarm"), s(5000, 800, 19, "normal", "hpBoost"), s(6000, 800, 13, "fast")]),
  wave(4, 8000, 200, [s(0, 2000, 5, "heavy", "hpBoost"), s(500, 2000, 5, "heavy", "controlResistance"), s(3000, 150, 88, "swarm"), s(6000, 500, 32, "fast", "speedBoost")]),
];
// Stage 8(어둠숲, 전 종류 혼합·특성 다수·두 길 모두 방어): 한 곳에서 갈라져 기지에서만 다시 만난다.
const STAGE8_WAVES: WaveDef[] = [
  wave(0, 15000, 80, [s(0, 2800, 7, "normal"), s(2000, 4000, 3, "fast")]),
  wave(1, 11000, 90, [s(0, 1000, 13, "fast", "speedBoost"), s(9000, 200, 20, "swarm")]),
  wave(2, 8000, 105, [s(0, 700, 10, "fast"), s(1000, 2500, 2, "heavy", "hpBoost"), s(8000, 200, 15, "swarm", "controlResistance")]),
  wave(3, 8000, 125, [s(0, 600, 26, "fast", "speedBoost"), s(1000, 800, 14, "normal", "controlResistance"), s(3000, 2500, 3, "heavy", "controlResistance"), s(9000, 150, 31, "swarm")]),
  wave(4, 8000, 210, [s(0, 500, 28, "fast", "speedBoost"), s(1000, 2000, 4, "heavy", "hpBoost"), s(2000, 2500, 3, "heavy", "controlResistance"), s(4000, 150, 38, "swarm"), s(5000, 800, 9, "normal", "hpBoost"), s(12000, 150, 23, "swarm")]),
];

const WAVES = [STAGE1_WAVES, STAGE2_WAVES, STAGE3_WAVES, STAGE4_WAVES, STAGE5_WAVES, STAGE6_WAVES, STAGE7_WAVES, STAGE8_WAVES];
const BASE_HP = [24, 40, 30, 24, 21, 16, 28, 28];
const INITIAL_GOLD = [300, 350, 350, 300, 345, 450, 360, 400];

export const GAME_CONTENT: ContentBundle = {
  contentVersion: "bal-05-v1",
  towers: [
    {
      type: "archer",
      buildCost: 100,
      upgradeCosts: [70, 110, 160],
      levels: {
        base: { damage: 12, attackPeriodMs: 800, rangeMt: 3500, projectileSpeedMtPerSec: 12000, projectileTtlMs: 2000 },
        increments: [
          { damage: 6, attackPeriodMs: 0, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0 },
          { damage: 6, attackPeriodMs: -50, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0 },
          { damage: 8, attackPeriodMs: -50, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0 },
        ],
      },
    },
    {
      type: "ballista",
      buildCost: 160,
      upgradeCosts: [110, 170, 240],
      levels: {
        base: { damage: 45, attackPeriodMs: 1800, rangeMt: 4500, projectileSpeedMtPerSec: 7000, projectileTtlMs: 2500 },
        increments: [
          { damage: 20, attackPeriodMs: 0, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0 },
          { damage: 25, attackPeriodMs: -100, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0 },
          { damage: 30, attackPeriodMs: -100, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0 },
        ],
      },
    },
    {
      type: "mage",
      buildCost: 160,
      upgradeCosts: [100, 150, 220],
      levels: {
        base: { damage: 11, attackPeriodMs: 1500, rangeMt: 3000, projectileSpeedMtPerSec: 8000, projectileTtlMs: 2500, aoeRadiusMt: 1500, burnDamage: 2, burnDurationMs: 1500, burnIntervalMs: 500 },
        increments: [
          { damage: 6, attackPeriodMs: 0, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0, aoeRadiusMt: 100, burnDamage: 3, burnDurationMs: 0, burnIntervalMs: 0 },
          { damage: 6, attackPeriodMs: -100, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0, aoeRadiusMt: 100, burnDamage: 3, burnDurationMs: 0, burnIntervalMs: 0 },
          { damage: 6, attackPeriodMs: -100, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0, aoeRadiusMt: 150, burnDamage: 4, burnDurationMs: 0, burnIntervalMs: 0 },
        ],
      },
    },
    {
      type: "frost",
      buildCost: 110,
      upgradeCosts: [80, 120, 170],
      levels: {
        base: { damage: 7, attackPeriodMs: 1000, rangeMt: 2750, projectileSpeedMtPerSec: 10000, projectileTtlMs: 2000, slowBp: 8000, slowDurationMs: 4500 },
        increments: [
          { damage: 2, attackPeriodMs: 0, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0, slowBp: 500, slowDurationMs: 0 },
          { damage: 2, attackPeriodMs: 0, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0, slowBp: 500, slowDurationMs: 500 },
          { damage: 3, attackPeriodMs: -100, rangeMt: 250, projectileSpeedMtPerSec: 0, projectileTtlMs: 0, slowBp: 500, slowDurationMs: 500 },
        ],
      },
    },
  ],
  enemies: [
    { type: "normal", hp: 90, speedMtPerSec: 1000, baseDamage: 1, killReward: 6 },
    { type: "fast", hp: 60, speedMtPerSec: 2200, baseDamage: 1, killReward: 8 },
    { type: "heavy", hp: 320, speedMtPerSec: 600, baseDamage: 3, killReward: 20 },
    { type: "swarm", hp: 30, speedMtPerSec: 1400, baseDamage: 1, killReward: 3 },
  ],
  traits: [
    { type: "controlResistance", resistBp: 5000, killRewardBonus: 3 },
    { type: "hpBoost", hpBoostBp: 5000, killRewardBonus: 3 },
    { type: "speedBoost", speedBoostBp: 3000, killRewardBonus: 3 },
  ],
  economy: { refundRateBp: 7000 },
  stages: STAGE_MAPS.map((map, i) => ({ stageId: map.stageId, initialGold: INITIAL_GOLD[i], baseHp: BASE_HP[i], map, waves: WAVES[i] })),
};
