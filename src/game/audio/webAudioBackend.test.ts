// REL-01b F1 — 디코딩 중이던 효과음이 끄기·숨김 이후에 시작되지 않고, 동시 재생 슬롯은 반환된다.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SoundEngine } from "./soundEngine";
import { WebAudioBackend } from "./webAudioBackend";

interface Source { buffer: unknown; started: boolean; stopped: boolean; onended: (() => void) | null; connect: () => { connect: () => void }; start: () => void; stop: () => void; loop: boolean }

class FakeCtx {
  state = "running";
  destination = {};
  sources: Source[] = [];
  decodes: (() => void)[] = [];
  decodeAudioData(): Promise<unknown> {
    return new Promise((resolve) => this.decodes.push(() => resolve({ decoded: true })));
  }
  createGain() { return { gain: { value: 0 }, connect: () => ({ connect: () => undefined }) }; }
  createBufferSource(): Source {
    const s: Source = {
      buffer: null, started: false, stopped: false, onended: null, loop: false,
      connect: () => ({ connect: () => undefined }),
      start: () => { s.started = true; },
      stop: () => { s.stopped = true; s.onended?.(); },
    };
    this.sources.push(s);
    return s;
  }
  resume() { this.state = "running"; return Promise.resolve(); }
  suspend() { this.state = "suspended"; return Promise.resolve(); }
}

let ctx: FakeCtx;
const flush = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };

beforeEach(() => {
  ctx = new FakeCtx();
  vi.stubGlobal("window", { AudioContext: function () { return ctx; } });
  vi.stubGlobal("fetch", () => Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }));
});
afterEach(() => vi.unstubAllGlobals());

const make = () => {
  const backend = new WebAudioBackend();
  let t = 0;
  const engine = new SoundEngine(backend, null, () => (t += 1000));
  return { backend, engine };
};
const finishDecode = async () => {
  await flush();
  for (const d of ctx.decodes.splice(0)) d();
  await flush();
};
const started = () => ctx.sources.filter((s) => s.started).length;

describe("WebAudioBackend 디코딩 경쟁", () => {
  it("정상 경로: 디코딩이 끝나면 재생한다", async () => {
    const { engine } = make();
    engine.playUi("tap");
    await finishDecode();
    expect(started()).toBe(1);
  });

  it("(a) 디코딩 중 SFX 끄기 → 시작하지 않고 슬롯 반환", async () => {
    const { engine } = make();
    engine.playUi("tap");
    await flush();
    engine.setSfx(false);
    await finishDecode();
    expect(started()).toBe(0);
    engine.setSfx(true);
    engine.playUi("tap");
    await finishDecode();
    expect(started()).toBe(1);
  });

  it("(b) 디코딩 중 숨김 → 시작하지 않고, 복귀 뒤에도 남지 않는다", async () => {
    const { engine } = make();
    engine.playUi("tap");
    await flush();
    engine.setHidden(true);
    await finishDecode();
    expect(started()).toBe(0);
    engine.setHidden(false);
    await flush();
    expect(started()).toBe(0);
  });

  it("(c) 숨김→즉시 복귀해도 이전 요청은 시작하지 않고, 새 요청은 재생된다", async () => {
    const { engine } = make();
    engine.playUi("tap");
    await flush();
    engine.setHidden(true);
    engine.setHidden(false);
    await finishDecode();
    expect(started()).toBe(0);
    engine.playUi("tap");
    await finishDecode();
    expect(started()).toBe(1);
  });

  it("취소된 요청도 동시 재생 슬롯을 돌려준다(최대 동시 수만큼 반복 요청 가능)", async () => {
    const { engine } = make();
    for (let round = 0; round < 6; round++) {
      engine.playUi("tap");
      engine.setHidden(true);
      await finishDecode();
      engine.setHidden(false);
    }
    expect(started()).toBe(0);
    engine.playUi("tap");
    await finishDecode();
    expect(started()).toBe(1);
  });
});
