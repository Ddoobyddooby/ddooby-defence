"use client";

import type { GameSession } from "../session/session";
import type { StageCard } from "../session/progress";
import { Credits } from "./Credits";
import { TitleLogo } from "./TitleLogo";
import { AudioToggles } from "./AudioToggles";
import { STAGE_NAMES, STR } from "./strings.ko";

const STATE_STYLE: Record<StageCard["state"], string> = {
  locked: "border-neutral-700 bg-neutral-900 text-neutral-500",
  available: "border-emerald-500 bg-neutral-900 text-neutral-100 hover:bg-neutral-800",
  cleared: "border-amber-400 bg-neutral-900 text-neutral-100 hover:bg-neutral-800",
  contentError: "border-red-500 bg-red-950/40 text-red-200",
};

export function StageSelect({ session, cards, notice, creditsOpen = false }: { session: GameSession; cards: readonly StageCard[]; notice: "unreadable" | "unavailable" | null; creditsOpen?: boolean }) {
  return (
    <main className="relative flex h-dvh w-full flex-col overflow-auto bg-neutral-950 p-3 text-neutral-100">
      <header className="mb-1 flex flex-wrap items-center gap-2">
        <TitleLogo />
        <div className="ml-auto flex items-center gap-2">
          <AudioToggles />
          <button type="button" className="min-h-10 rounded border border-neutral-600 bg-neutral-800 px-3 text-sm font-semibold text-neutral-300 hover:bg-neutral-700" onClick={() => session.openCredits()} data-testid="credits-button">
            {STR.credits.button}
          </button>
        </div>
      </header>
      <p className="mb-2 text-sm text-neutral-400">{STR.pickStage}</p>
      <div className="grid flex-1 grid-cols-4 content-start gap-2" data-testid="stage-cards">
        {cards.map((card) => {
          const enterable = card.state === "available" || card.state === "cleared";
          return (
            <button
              key={card.index}
              type="button"
              disabled={!enterable}
              onClick={() => session.startStage(card.index)}
              data-testid={`stage-card-${card.index}`}
              data-state={card.state}
              className={`flex min-h-24 min-w-0 flex-col items-start gap-0.5 rounded-lg border-2 p-2 text-left disabled:cursor-not-allowed ${STATE_STYLE[card.state]}`}
            >
              <span className="text-xs text-neutral-400">Stage {card.index + 1}</span>
              <span className="text-sm font-semibold leading-tight">{STAGE_NAMES[card.index]}</span>
              <span className="text-sm font-semibold">{STR.card[card.state]}</span>
              {card.state === "locked" && <span className="text-xs">{STR.cardHintLocked}</span>}
              {card.state === "contentError" && (
                <span className="text-xs">
                  {STR.cardHintError}
                  <ul className="mt-1 list-disc pl-4 text-[11px] opacity-90">
                    {card.diagnostics.slice(0, 3).map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </span>
              )}
            </button>
          );
        })}
      </div>
      {notice === null ? (
        <p className="mt-2 text-xs text-neutral-500">{STR.progressNote}</p>
      ) : (
        <p className="mt-2 rounded border border-amber-500/60 bg-amber-950/40 px-2 py-1 text-xs text-amber-200" role="status" data-testid="progress-notice" data-notice={notice}>
          {STR.progressNotice[notice]}
        </p>
      )}
      {creditsOpen && <Credits session={session} />}
    </main>
  );
}
