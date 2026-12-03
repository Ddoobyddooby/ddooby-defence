// BAL-01 보고서 생성: 번들 → Markdown. 순수 함수(파일·콘솔 출력은 호출자 몫).
import type { ContentBundle, TowerType } from "../core/content/types";
import { STAGES, collectData, evaluateCriteria, type BalanceData } from "./criteria";
import { towerLevelStats } from "../core/content/levelStats";
import type { BotId } from "./bots";
import type { RunResult } from "./runner";

const BOT_ORDER: readonly BotId[] = ["B0", "B1", "B2", "B3a", "B3b", "B3c", "B3d", "B4", "B5"];
const TOWERS: readonly TowerType[] = ["archer", "ballista", "mage", "frost"];
const pct = (r: RunResult): string => `${Math.round((r.baseHp * 1000) / r.maxBaseHp) / 10}%`;
const out = (r: RunResult): string => (r.outcome === "victory" ? "승" : r.outcome === "defeat" ? "패" : "시간초과");

/** 튜닝 이력(시도한 값 → 결과). 후보 수치가 바뀌면 사람이 갱신한다. */
export const TUNING_HISTORY_V1: readonly string[] = [
  "DEV_PLACEHOLDER 그대로(초기 골드 300/350/400 가정): B1 이 S1·S2·S3 모두 기지 HP 100% 로 이겨 BALX-03(S3 40~90%)·BALX-04·BALX-05 실패. S3 가 너무 쉬움.",
  "S3 웨이브 수를 전부 키움(배율): 초반(W1~W2)부터 모든 봇이 새서 B1 도 S3 에서 불안정 → 후반만 거칠게, 초반은 완만하게 하는 손으로 쓴 웨이브로 전환.",
  "서리 감속 5500bp·2500ms → 6500~8000bp·3500~4500ms, 사거리 2500 → 2750: 서리를 뺀 봇(B5)이 B1 보다 나빠지게 함(BALX-09). 사거리는 마법(3000) 미만을 지켜야 검증 통과(사거리 순서 규칙).",
  "발리스타 투사체 속도 10000 → 7000mt/s: 고속형 상대 발리스타 효율을 낮춰 궁수가 고속형 상대 골드당 처치 2위가 되게 함. 궁수 Lv1 피해 10 → 12, 고속형 HP 70 → 60 과 함께 적용(궁수 1~2위, 발리스타 중장형 1위 유지).",
  "마법사 Lv1 피해 16 → 15 → 13 → 12: 마법만 쓰는 봇(B3c)이 S3 에서 B1 보다 높은 HP 로 이기던 문제(BALX-05 '승리한 단일 종류는 B1 보다 HP 낮음') 해소. 서리 Lv1 피해 8 → 7 로 단독 DPS 서리 최저(마법 12/1.5s = 8.0 과 동률이던 것) 확보.",
  "S3 웨이브 수 ×1.25, 이후 W3~W5 ×1.15, 간격 ×0.8~0.9: B1 의 S3 HP 가 98% → 25% 로 절벽(민감도 큼). 간격 ×0.9 + 개수 ×1.25 가 40~90% 구간. 일반형 HP 80 → 90(S3 B2 가 이기던 것 해소).",
  "S3 기지 HP 50 → 40 → 36 → 32 → 30: B2(초보)가 S3 에서 아슬하게 이기던 것을 패배로. 일반형 HP 90 을 쓰면서 HP 30 유지.",
  "S3 전투 시간: W3 중장형 12 → 9~8기·간격 1600 → 1100, 군집 두 무리 사이 공백(≥ 3000ms) 추가, W4 일반형 간격 650 → 550 으로 웨이브당 전투 75초 이내, 스테이지 시간 360초 이내. 준비 시간 W2~W5 15000 → 8000ms.",
  "S1 W2 전투 시간이 20초대로 짧아져 일반형 4기 추가(offset 8000, 3000ms 간격) → 32.6초.",
  "최종 v1 은 위 값의 결과이며 BALX-01~10 모두 통과. 기준을 맞추려고 봇 규칙(구성 순서·상한 6·B2 규칙)은 바꾸지 않았고 맵(STAGE_MAPS)도 그대로다.",
];

/** Stage 4·5 추가 튜닝(bal-02-v1). Stage 1~3 값·공통 수치는 불변. */
export const TUNING_HISTORY_V2: readonly string[] = [
  "S4 첫 안(고속형 단일 위주, 기지 HP 32): B1 이 W1 에 7누수 후 전 웨이브 0누수(B1 은 설치 상한 6 에서 골드가 남음), B2(초보)는 이익 구조상 궁수 41기까지 쌓아 100% 로 이김 → '고속은 궁수가 정답' 이라 BALX-04 불가.",
  "S4 고속형 수를 키움(웨이브 4·5 에 80~110기): B1 22% 로 무너지는데 B2 는 91% 유지(궁수 누적). 경제가 후반 압박을 흡수 → 기준 충족 방향이 아님.",
  "S4 후반에 중장(체력 강화)·군집·제어 저항 일반형을 섞고(고속 비중은 절반 이상 유지, 53%) 초반 고속·군집 러시를 키움: 궁수만 쓰는 B2 가 W2·W3 에서 누수로 무너지고 B1 은 5~6 누수. 기지 HP 32 → 30 → 24 로 B2 패배 확정(B1 79%).",
  "S4 W1 전투 22초 < 30초 → 고속 9기 간격 1800 → 11기 2600ms 로 늘려 30초 확보.",
  "S5 첫 안(중장 8~12기 위주): 전투 85~106초, 스테이지 478~510초. 경로 54칸·중장 600mt/s(끝까지 88초) 때문에 BALX-07 불가 → claude-main 질의(2026-11-27): ①'중장 비중' = 기본 체력 합 기준, ②S5 만 웨이브 전투 ≤ 90초·스테이지 ≤ 380초, 경로 유지.",
  "S5 중장 3~10기 + 고속·군집·일반형 호위 대량(기본 체력 합 기준 중장 최대 유지): 호위가 B1 누수 압박을 만들고 중장은 일찍 죽는다. 준비 8초, 기지 HP 36 → 30 → 28 → 18. 시도 값→결과: 호위 120~160기/ 간격 150~250ms 에서 B3c(마법만)가 B1 보다 좋았다(마법 범위 공격이 밀집 호위를 쓸어냄: B1 89~93% vs B3c 96%).",
  "마법만 쓰는 봇이 B1 을 이기는 문제 해결: 일반형 간격을 500 → 700~1000ms, 중장 간격 1500 → 2000~2500ms 로 벌려 범위 공격 효율을 낮추고, W2 에 속도 강화 고속형(마법 포탄이 못 맞춤)을 넣어 B1(궁수 포함)이 더 잘 버티게 함. W2 중장은 체력 강화 없이 3기(체력 강화 4기는 전투 88초로 시간 초과). 결과 B1 78% > B3c 33%.",
  "S5 스테이지 시간 389~398초 → 379초: W2~W4 일반형 호위 수·간격 줄임(전투 시간은 마지막 일반형·중장이 죽는 시점이 좌우). 이후 리뷰(F1)로 S5 첫 웨이브 준비를 8초 → 15초로 늘리고 S5 총 시간 상한을 390초로 올렸다(claude-main 결정).",
  "봇 규칙·맵·공통 수치(타워·적·특성·경제)는 바꾸지 않았다.",
];

/** BURN-01(bal-03-v1) 후보 선택 이력: 마법 불꽃 장판 수치를 낮춰 가며 B1 결과(남은 기지 HP S3/S4/S5)와 BALX 통과 수를 본 것. 기준선 bal-02-v1 = 83.3/79.2/77.8, 11/11. */
export const TUNING_HISTORY_V3: readonly string[] = [
  "계약 시작점(장판 2/3/3/4, 2000ms, 간격 500ms, 폭발 12/+8/+8/+10): B1 S1·S2·S4·S5 100%, S3 96.7% 로 8/11(BALX-03·05·07 실패). 마법 범위 장판이 밀집 호위를 쓸어내 모든 스테이지가 쉬워짐.",
  "장판을 1/1/2/2·500ms 까지 약하게(적 한 마리 최대 1~2): 10/11 — S3 만 93.3% 로 BALX-03 실패(장판 0 이면 83.3%, 1틱·피해 1 이어도 같음). 피해 합이 2 를 넘으면 S4·S5 도 100%. 사용자 결정: 장판은 눈에 띄는 세기로 두고(피해 2/3/3/4, 지속 1500ms, 간격 500ms = 한 마리 최대 6~12) 난이도를 다시 맞춘다.",
  "폭발 피해를 내려 장판에 나누기(결정 d): BALX-09(마법 Lv1·Lv4 단독 DPS > 서리)가 하한(Lv1 11, Lv4 약 29)을 정해 폭발 11/+6/+6/+6 이 최소. 그래도 B1 은 S1~S5 100% 로 9/11(BALX-03·07 실패) — 폭발을 줄여서는 불가.",
  "웨이브 마릿수 ×1.2~1.8·간격 ×0.5~0.75(밀도↑)·×1.4~1.8(간격↑) 시도: S3 B1 은 전부 100%(범위 공격이 밀도에 비례해 강해짐), 전투 시간만 늘어 BALX-07 상한 위반. 웨이브 구성은 그대로 두기로 함.",
  "초기 골드가 가장 잘 듣는 손잡이: S3 400 → 280(B1 100% → 86.7%), S4 420 → 300(→ 75%), S5 440 → 345(→ 50%; 340~347 에서 38.9~50%, 348 부터 83.3% 로 칼날). 나머지(웨이브·기지 HP·준비 시간·타워·적·특성·경제)는 변경 없음. 결과 11/11.",
  "대조: 장판을 끄면 bal-02-v1(초기 골드 400/420/440)에서 83.3/79.2/77.8. 이번 값은 S3 86.7 / S4 75 / S5 50 이라 기준(S3 40~90·S4 30~85·S5 25~80)과 S3 ≥ S4 ≥ S5 추세를 만족한다.",
];

/** STAGE-68(bal-04-v1) 튜닝 이력: Stage 6~8 웨이브·초기 골드·기지 HP. 공통 수치(타워·적·특성·경제, bal-03-v1)와 Stage 1~5 값은 바꾸지 않았다. */
export const TUNING_HISTORY_V4: readonly string[] = [
  "1단계(구현용) 임시 값 = Stage 5 웨이브 ×1.1/×1.2/×1.3, 초기 골드 450/460/470, 기지 HP 18/16/15: B1 은 S6 W2 패배, S7 25%, S8 W2 패배. 승인 후보가 아니라 맵·렌더 검증용이었다.",
  "봇 배치 확장(BALANCE 8.2): 경로가 여럿이면 자리 점수는 경로별 커버 표본의 합(공통 구간은 경로마다 세므로 합류·기지 쪽이 높다), 거기에 '지금까지 설치한 타워가 한 번도 덮지 못한 경로가 있으면 그 경로를 가장 많이 덮는 칸에 설치' 규칙을 더했다. 비교한 안: (가) 가장 적게 덮인 경로를 매번 우선 / (나) 설치 뒤 가장 약한 경로의 덮임을 최대화 — 둘 다 W1 에서 타워가 갈려 누수 5~6 으로 결과가 크게 흔들려 채택하지 않았다((나)는 같은 웨이브에서 배율 90/100/110/120% 에 B1 72%/패/패/패, 채택안은 50/55.6/44.4% 로 완만). 채택안은 같은 입력에서 한 칸 차이로 결과가 뒤집히지 않았고, 현재 세 맵에서는 첫 타워가 이미 두 경로를 덮어 보조 규칙이 개입하지 않는다(경로 하나인 Stage 1~5 의 배치는 이전과 같다).",
  "S6(사막, 고속+군집): 웨이브 배율을 56~84% 로 훑으면 B1 이 89→61→83→33→11→17%→패배→패배(W4 의 고속 속도 강화 + 군집에서 절벽). 구성을 W4·W5 의 고속·군집을 간격 600/500ms 로 풀고 W3 중장 5→3기로 줄이니 W1~W3 누수 0~2, W4 에서만 7 이 새는 안정 구간이 생겼다. 초기 골드 450(W1 타워 3), 기지 HP 18 → 16 으로 B1 43.8%.",
  "S7(화산길, 중장+제어 저항): 마릿수를 130~350% 로 키워도 B1 은 100%(후반 웨이브는 Lv4 타워 6기가 쓸어냄, 남는 골드 700~2700). 후반을 키우면 전투 시간만 상한(75초)을 넘고, 초기 골드를 낮추면 W1 에서 한 번에 무너지는 절벽(당시 구성에서 300~340 은 W1 패배, 350 은 93.8%). 그래서 압박을 W1·W2 에 두고(W1 ×185%, W2 ×150% — 중장 느림 때문에 중장 수는 늘리지 않고 일반·고속 증량) 후반은 제어 저항 중장 위주 그대로, 초기 골드 360(W1 타워 3). 기지 HP 30 → 28 로 B1 39.3%.",
  "S8(어둠숲, 혼합): 첫 안(마릿수 적은 혼합 웨이브)은 궁수만 쓰는 B3a 가 100% 로 B1(36.7%)을 이기고 초보 B2 도 승리 → BALX-04·05 실패. 마릿수를 키우면(150~250%) B1 이 먼저 무너져 격자 2,000여 조합(초기 골드 400~500, 기지 HP 30·45)에서 기준 통과 0건. S6 에서 B3a·B3b·B3d 를 잡은 구성(고속 속도 강화·군집·중장 체력 강화)에 제어 저항·체력 강화 특성을 섞은 W3~W5 로 바꾸고, 웨이브별 배율(W2~W5 50~90%)·초기 골드(400/450)·기지 HP 30 을 격자로 탐색: 통과 6건(B1 20~57%, 단일 종류 전부 패배) 중 B1 40% 인 [W2 50 / W3 50 / W4 70 / W5 60%], 초기 골드 400 을 채택. 기지 HP 30 → 28 로 35.7%.",
  "채택값: S6 골드 450·HP 16, S7 골드 360·HP 28, S8 골드 400·HP 28, 준비 시간 W1 15초·W2~W5 8초(Stage 4·5 와 같음). B1 남은 기지 HP S5 50 → S6 43.8 → S7 39.3 → S8 35.7. 맵·봇의 기존 규칙(구성 순서·상한 6·B2)·공통 수치는 바꾸지 않았다.",
];

/** GRID-01 2단계(bal-05-v1) 재조정 이력: 격자 18×10 → 14×8 로 경로가 짧아진 8개 맵에 맞춘다. 기준·봇 규칙은 그대로. */
export const TUNING_HISTORY_V5: readonly string[] = [
  "출발점(bal-04-v1 수치를 14×8 맵에 그대로): BALX 5/11. B1 남은 HP S1 100 / S2 100 / S3 73.3 / S4 54.2 / S5 38.9 / S6 패 / S7 W1 패 / S8 96.4. 경로가 짧아 적이 사정거리 안에 머무는 시간이 줄었고(S1·S6·S8 전투·총 시간이 기준 미달), S6·S7 은 패배, S8 은 너무 쉬움.",
  "스테이지 단위 값(웨이브·간격·수, 초기 골드, 기지 HP, 준비 시간)을 먼저 조정: S1 W2~W5 끝에 일반형 2기씩 늦게 합류(전투 ≥ 30초·총 ≥ 240초), S3 W1 고속 4→8·간격 1500(서리가 의미를 갖게 해 B5 < B1) + 초기 골드 280 → 350, S4 W2 군집 시작 6000 → 8500ms(전투 ≥ 30초), S6 마릿수 ×0.9 + 준비 시간 W1 20초·W2 12초·W3 10초, S7 W1 ×0.6·W2 ×0.5·W3 ×0.68·W4~W5 ×0.8, S8 W1~W5 ×1.375/1.625/1.0/1.25/1.25 + W2 준비 11초, S5 기지 HP 18 → 21(S5 ≥ S6 − 10%p 추세).",
  "후반 웨이브(W3~W5)를 키워도(S5 ×1.4~2.2, S3 W2~W5 ×1.2~1.6) B1 은 그 웨이브에서 누수 0: Lv4 타워 6기를 갖춘 뒤라 압박은 W1·W2 에서만 생긴다. 마법만 쓰는 B3c 는 S5 에서 B1 과 같거나 더 높은 HP(50~94%)로 이겨 BALX-05(승리한 단일 종류는 B1 보다 HP 적음)가 스테이지 값만으로는 불가.",
  "타워 수치(최소 변경): 마법 건설 비용 150 → 160 한 가지. 비교한 안: 불꽃 피해 1/2/2/3(B1 S8 패, S4 4.2%), 불꽃 지속 1000ms(B1 S3 66.7%·S8 50%, B3c 가 S3·S5 승리 유지), 건설 비용 180(B3c 가 S1 에서 패배 → '4종 모두 S1 승리' 위반), 170(S1 B3c 패). 160 에서 B3c 는 S1 25% 승리·S4~S8 패배·S3 23.3%·S5 14.3% 로 B1(70/47.6)보다 낮고 BALX-09(마법 DPS·군집 처치 1위)는 그대로 통과. 불꽃 장판 수치(2/3/3/4)는 사용자 결정이라 건드리지 않았다.",
  "S6 는 마릿수 ×0.9 에서 B1 43.8% 구간(×0.7 87.5 → ×0.75 62.5 → ×0.8 31.3 → ×0.9 43.8 로 칼날), S7 은 W2 가 압박의 중심(W1 ×0.55 50% · ×0.6 39.3%)이라 W1 ×0.6 으로 고정, S8 은 마릿수 ×1.35 이상이면 B1 이 W4 에서 무너져(패) W3 만 줄이고 W1·W2 를 키워 35.7%.",
  "채택값과 결과는 위 표(2·3절). 사용자 승인 대기. 알려진 위험: S6·S7·S8 은 수치 한 칸 차이로 결과가 크게 바뀌는 구간이 있다(칼날).",
];

const stageLabel = (s: number): string => `S${s + 1}`;

function runTable(d: BalanceData): string {
  const rows = [`| 봇 | ${STAGES.map((s) => `S${s + 1}`).join(" | ")} |`, `|---|${STAGES.map(() => "---").join("|")}|`];
  for (const id of BOT_ORDER) {
    rows.push(`| ${id} | ${STAGES.map((s) => `${out(d.runs[id][s])} ${pct(d.runs[id][s])} · ${Math.round(d.runs[id][s].seconds)}s · W${d.runs[id][s].reachedWave}`).join(" | ")} |`);
  }
  return rows.join("\n");
}

function b1Detail(d: BalanceData): string {
  const rows = ["| 스테이지 | 웨이브별 전투(초) | 누수(웨이브별) | 총 시간 | W1 시작 타워 | 레벨 Lv1~4 | 골드 수입(처치+웨이브) | 지출(설치+강화) | 남은 골드 |", "|---|---|---|---|---|---|---|---|---|"];
  for (const s of STAGES) {
    const r = d.runs.B1[s];
    rows.push(
      `| ${stageLabel(s)} | ${r.waves.map((w) => w.combatSeconds).join(" / ")} | ${r.waves.map((w) => w.leaks).join(" / ")} | ${r.seconds}s | ${r.towersAtFirstWave} | ${r.levelDist.join("/")} | ${r.incomeKill}+${r.incomeWaveClear} | ${r.spentBuild}+${r.spentUpgrade} | ${r.finalGold} |`,
    );
  }
  const share = ["", "| 스테이지 | " + TOWERS.join(" | ") + " | 장판(마법에 포함) |", "|---|" + TOWERS.map(() => "---").join("|") + "|---|"];
  for (const s of STAGES) {
    const r = d.runs.B1[s];
    const total = TOWERS.reduce((n, t) => n + r.damageByTower[t], 0) || 1;
    share.push(`| ${stageLabel(s)} | ${TOWERS.map((t) => `${Math.round((r.damageByTower[t] * 1000) / total) / 10}%`).join(" | ")} | ${Math.round((r.burnDamage * 1000) / total) / 10}% |`);
  }
  return rows.join("\n") + "\n\n타워별 피해 비중(B1):\n" + share.join("\n");
}

function roleTable(d: BalanceData): string {
  const rows = ["| 적 | 타워 | 설치 수 | 처치/전체 | 처치/1000골드 | 피해/골드 | 누수 |", "|---|---|---|---|---|---|---|"];
  for (const r of d.roles) rows.push(`| ${r.enemy} | ${r.tower} | ${r.towers} | ${r.kills}/${r.total} | ${r.killsPerKGold.toFixed(1)} | ${r.damagePerGold.toFixed(2)} | ${r.leaks} |`);
  return rows.join("\n");
}

function valueTable(bundle: ContentBundle): string {
  const t = ["| 타워 | 설치 | 강화(Lv2/3/4) | Lv1 피해 | 주기(ms) | 사거리(mt) |", "|---|---|---|---|---|---|"];
  for (const x of bundle.towers) t.push(`| ${x.type} | ${x.buildCost} | ${x.upgradeCosts.join("/")} | ${x.levels.base.damage} | ${x.levels.base.attackPeriodMs} | ${x.levels.base.rangeMt} |`);
  const e = ["", "| 적 | HP | 속도(mt/s) | 기지 피해 | 처치 보상 |", "|---|---|---|---|---|"];
  for (const x of bundle.enemies) e.push(`| ${x.type} | ${x.hp} | ${x.speedMtPerSec} | ${x.baseDamage} | ${x.killReward} |`);
  const mage = bundle.towers.find((x) => x.type === "mage");
  const burn = ["", "| 마법탑 불꽃 장판(BURN-01) | Lv1 | Lv2 | Lv3 | Lv4 |", "|---|---|---|---|---|"];
  if (mage !== undefined) {
    const lv = [1, 2, 3, 4].map((n) => towerLevelStats(mage, n));
    burn.push(`| 장판 피해(간격마다) | ${lv.map((x) => x.burnDamage).join(" | ")} |`, `| 지속(ms) | ${lv.map((x) => x.burnDurationMs).join(" | ")} |`, `| 간격(ms) | ${lv.map((x) => x.burnIntervalMs).join(" | ")} |`);
  }
  const s = ["", "| 스테이지 | 초기 골드 | 기지 HP | 웨이브 수 |", "|---|---|---|---|"];
  for (const x of bundle.stages) s.push(`| ${x.stageId} | ${x.initialGold} | ${x.baseHp} | ${x.waves.length} (준비 ${x.waves.map((w) => w.prepMs / 1000).join("/")}s) |`);
  return [...t, ...burn, ...e, ...s].join("\n");
}

export function buildReport(bundle: ContentBundle, data: BalanceData = collectData(bundle)): string {
  const crit = evaluateCriteria(bundle, data);
  const L: string[] = [];
  L.push(`# BAL-01 밸런스 검증 보고서 (${bundle.contentVersion})`);
  L.push("", "> 후보 수치, 사용자 승인 전. `npm run balance` 가 생성한다(결정적: 같은 번들이면 같은 결과).", "");
  L.push("## 1. 통과 기준 요약", "", "| 기준 | 결과 | 근거 |", "|---|---|---|");
  for (const c of crit) L.push(`| ${c.id} ${c.title} | ${c.pass ? "통과" : "실패"} | ${c.detail.replaceAll("|", "/")} |`);
  L.push("", `전체: ${crit.filter((c) => c.pass).length}/${crit.length} 통과`, "");
  L.push("## 2. 봇 × 스테이지 결과", "", "(결과 · 남은 기지 HP · 총 시간 · 도달 웨이브)", "", runTable(data), "");
  L.push("## 3. B1 상세", "", b1Detail(data), "");
  L.push("## 4. 역할 측정 (스테이지 2 경로, 골드 800, 단일 적×단일 타워)", "", roleTable(data), "");
  L.push("## 5. 후보 수치 요약", "", valueTable(bundle), "");
  L.push("## 6. 튜닝 이력 (시도한 값 → 결과)", "", "Stage 1~3(bal-01-v1)", "", ...TUNING_HISTORY_V1.map((h, i) => `${i + 1}. ${h}`), "", "Stage 4·5(bal-02-v1)", "", ...TUNING_HISTORY_V2.map((h, i) => `${i + 1}. ${h}`), "", "마법 불꽃 장판(bal-03-v1, BURN-01)", "", ...TUNING_HISTORY_V3.map((h, i) => `${i + 1}. ${h}`), "", "Stage 6~8(bal-04-v1, STAGE-68)", "", ...TUNING_HISTORY_V4.map((h, i) => `${i + 1}. ${h}`), "", "14×8 격자 재조정(bal-05-v1, GRID-01 2단계)", "", ...TUNING_HISTORY_V5.map((h, i) => `${i + 1}. ${h}`), "");
  return L.join("\n");
}
