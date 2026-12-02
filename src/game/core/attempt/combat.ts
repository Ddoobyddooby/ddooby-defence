// SIM-02 — 전투 순수 helper (SIM-CONTRACT 14.6). 상태를 바꾸지 않는다. 비교는 모두 정수.
import type { TargetingMode } from "../sim/commands";

/** 사거리 안 후보 한 명. d2 = 타워 중심~적 위치 거리². */
export interface TargetCandidate {
  readonly id: number;
  /** 자기 경로 길이 − 진행도(남은 거리). 작을수록 기지에 가깝다(SIM-CONTRACT 14.6 개정, 10.3). */
  readonly remainingMt: number;
  readonly hp: number;
  readonly d2: number;
}

/** a 가 b 보다 우선이면 음수. 동률 규칙: 남은 거리는 작은 쪽, 순번(=enemyId)은 작은 쪽(14.6). 저장 순서에 의존하지 않는다. */
function compare(mode: TargetingMode, a: TargetCandidate, b: TargetCandidate): number {
  switch (mode) {
    case "first":
      return a.remainingMt - b.remainingMt || a.id - b.id;
    case "last":
      return b.remainingMt - a.remainingMt || a.id - b.id;
    case "close":
      return a.d2 - b.d2 || a.remainingMt - b.remainingMt || a.id - b.id;
    case "strong":
      return b.hp - a.hp || a.remainingMt - b.remainingMt || a.id - b.id;
  }
}

export function pickTarget(mode: TargetingMode, candidates: readonly TargetCandidate[]): TargetCandidate | undefined {
  let best: TargetCandidate | undefined;
  for (const c of candidates) if (best === undefined || compare(mode, c, best) < 0) best = c;
  return best;
}
