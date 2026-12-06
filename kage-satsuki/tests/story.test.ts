import { describe, expect, it } from 'vitest';
import { BATTLES, findBattle } from '../src/data/battles';
import { ENDINGS, evaluateEnding, SCENES, START_SCENE } from '../src/data/index';
import { TRAINING } from '../src/data/training';
import { act, availableActions, createBattle } from '../src/engine/battle';
import { Runner, validateScenes } from '../src/engine/runner';
import { createInitialState, normalizeState } from '../src/engine/state';
import { buy, calendar, findPeriod, isGift, useItem } from '../src/engine/training';
import { ROUTE_CHARS, type BattleResult, type GameState, type RouteCharId } from '../src/engine/types';

const RESULTS: BattleResult[] = ['win', 'perfect', 'lose', 'survive', 'faint'];
const seq = (seed: number) => {
  let x = seed;
  const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) r();
  return r;
};

/** 처음부터 끝까지 무작위로. 육성은 건너뛰고, 대신 호감도·미학을 조금씩 무작위로 올린다 */
function playAll(seed: number) {
  const rng = seq(seed);
  const r = new Runner(SCENES, createInitialState(), { scene: START_SCENE, index: 0 });
  const seen = new Set<string>();
  let d = r.current();
  for (let i = 0; i < 20000 && d.kind !== 'ending' && d.kind !== 'end'; i++) {
    seen.add(d.scene.id);
    if (d.kind === 'choice') d = r.choose(d.options[Math.floor(rng() * d.options.length)].index);
    else if (d.kind === 'battle') d = r.finishBattle(RESULTS[Math.floor(rng() * RESULTS.length)]);
    else if (d.kind === 'training') {
      const c = ROUTE_CHARS[Math.floor(rng() * ROUTE_CHARS.length)];
      r.state.affection[c] = Math.min(100, r.state.affection[c] + Math.floor(rng() * 40));
      r.state.aesthetic = Math.min(10, r.state.aesthetic + Math.floor(rng() * 3));
      d = r.finishTraining();
    } else d = r.advance();
  }
  return { r, d, seen };
}

describe('전체 스토리 (챕터 1~30)', () => {
  it('데이터 점검: 오류·경고 0개', () => {
    expect(validateScenes(SCENES, BATTLES.map((b) => b.id), TRAINING.periods.map((p) => p.id))).toEqual([]);
  });

  it('무작위 300판 모두 엔딩에 도착하고, 엔딩이 여러 갈래로 나온다', () => {
    const got = new Set<string>();
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const { d, seen: s } = playAll(seed);
      expect(d.kind, `seed ${seed} 멈춘 곳 ${d.scene.id}`).toBe('ending');
      if (d.kind === 'ending') got.add(d.id);
      s.forEach((x) => seen.add(x));
    }
    expect(got.size).toBeGreaterThanOrEqual(8);
    // 이야기 장면 대부분을 한 번은 지나간다 (테스트 씬 제외)
    const story = SCENES.filter((s) => !s.id.startsWith('test_') && !s.id.startsWith('end_') && !s.id.startsWith('ending_'));
    const missed = story.filter((s) => !seen.has(s.id)).map((s) => s.id);
    expect(missed.length / story.length).toBeLessThan(0.15);
  });

  it('1차 세이브(새 변수 없음)를 불러와도 그대로 이어진다', () => {
    const old = { affection: { itadori: 30 }, alignment: 5, aesthetic: 2, battles: { ch6: 'win' }, flags: { if_vault: true }, choices: { report: 'hide' } };
    const s = normalizeState(old as unknown as Partial<GameState>);
    expect(s.choices.ch26_turn).toBeUndefined();
    const r = new Runner(SCENES, s, { scene: 'ch08_01', index: 0 });
    expect(r.current().kind).toBe('line');
  });
});

describe('엔딩 23개', () => {
  const base = (top?: RouteCharId, aff = 0) => {
    const s = createInitialState();
    if (top) s.affection[top] = aff;
    return s;
  };

  it('갤러리 목록은 23칸이고 id 가 겹치지 않는다', () => {
    expect(ENDINGS.length).toBe(23);
    expect(new Set(ENDINGS.map((e) => e.id)).size).toBe(23);
  });

  for (const c of ROUTE_CHARS) {
    it(`${c}: 진 / 굿 / 비터 / 배드`, () => {
      const t = base(c, 85);
      t.alignment = 45;
      t.choices.ch29 = 'complete';
      t.clanFate = 'dissolved';
      t.flags.if_junpei = true;
      t.flags.if_vault = true;
      expect(evaluateEnding(t).id).toBe(`${c}_true`);

      const g = base(c, 65);
      g.alignment = 25;
      expect(evaluateEnding(g).id).toBe(`${c}_good`);

      const b = base(c, 65);
      b.alignment = -15;
      expect(evaluateEnding(b).id).toBe(`${c}_bitter`);

      const d = base(c, 30);
      d.choices.ch28 = 'down';
      expect(evaluateEnding(d).id).toBe(`${c}_bad`);
    });
  }

  it('카게 가문 엔딩: 끝까지 남음 + 성향 −30 이하', () => {
    const s = base('maki', 70);
    s.choices.ch26_turn = 'stay';
    s.alignment = -35;
    expect(evaluateEnding(s).id).toBe('kage_clan');
  });

  it('히든 「하나의 선」: IF흑 + 미학 10 + 일격 완성 + 1위 60 미만', () => {
    const s = base('gojo', 59);
    s.flags.if_black = true;
    s.aesthetic = 10;
    s.choices.ch29 = 'complete';
    expect(evaluateEnding(s).id).toBe('hidden_line');
    s.affection.gojo = 60; // 누군가와 가까우면 히든이 아니다
    expect(evaluateEnding(s).id).not.toBe('hidden_line');
  });

  it('그 밖에는 고독한 화가', () => {
    expect(evaluateEnding(createInitialState()).id).toBe('lonely_painter');
  });

  it('진 엔딩은 IF 2개 이상 필요 (1개면 굿)', () => {
    const s = base('itadori', 85);
    s.alignment = 45;
    s.choices.ch29 = 'complete';
    s.clanFate = 'severed';
    s.flags.if_nanami = true;
    expect(evaluateEnding(s).id).toBe('itadori_good');
  });
});

describe('2차~5차 전투', () => {
  const gs = createInitialState();
  const mid = () => 0.5;

  it('25개 전투가 모두 들어 있고, 무작위로 싸워도 결과가 난다', () => {
    const ext = BATTLES.filter((b) => /^ch(1\d|2\d)_/.test(b.id));
    expect(ext.length).toBe(25);
    for (const d of ext) {
      for (let seed = 1; seed <= 10; seed++) {
        const rng = seq(seed);
        const b = createBattle(d, rng, gs);
        for (let i = 0; i < 400 && !b.result; i++) {
          const acts = availableActions(b, gs).filter((a) => a.enabled);
          const a = acts[Math.floor(rng() * acts.length)];
          const part = d.enemy.parts[Math.floor(rng() * d.enemy.parts.length)];
          if (a.action === 'slash' || a.action === 'art') act(b, { type: a.action, part }, gs, rng);
          else if (a.action === 'extra') act(b, { type: 'extra', index: a.index! }, gs, rng);
          else if (a.action === 'support') act(b, { type: 'support', ally: a.ally! }, gs, rng);
          else act(b, { type: a.action } as never, gs, rng);
        }
        expect(b.result, d.id).toBeDefined();
      }
    }
  });

  it('firstStrikeIf: 미학 8 이상이면 스쿠나에게도 첫 공격 한 번만 기습', () => {
    const s = createInitialState();
    s.aesthetic = 8;
    const b = createBattle(findBattle('ch28_relay')!, mid, s);
    act(b, { type: 'slash', part: '머리' }, s, mid);
    expect(b.log.join('\n')).toContain('단 한 번, 선이 먼저 닿았다.');
    const g = b.gauge;
    act(b, { type: 'slash', part: '머리' }, s, mid);
    expect(b.log.filter((l) => l.includes('단 한 번')).length).toBe(1);
    expect(b.gauge - g).toBeLessThan(40);
    const c = createBattle(findBattle('ch28_relay')!, mid, gs);
    act(c, { type: 'slash', part: '머리' }, gs, mid);
    expect(c.log.join('\n')).not.toContain('단 한 번');
  });

  it('언니·쵸소는 호감도 없이도 지원 요청', () => {
    const b = createBattle(findBattle('ch27_father_duo')!, mid, gs);
    expect(availableActions(b, gs).find((a) => a.action === 'support')?.ally).toBe('sister');
    const c = createBattle(findBattle('ch28_relay_choso')!, mid, gs);
    expect(availableActions(c, gs).some((a) => a.ally === 'choso')).toBe(true);
  });
});

describe('상점 · 달력', () => {
  it('장비는 사면 바로 스탯이 오르고 하나만', () => {
    const s = createInitialState();
    s.money = 20000;
    expect(buy(TRAINING, s, 'whetstone')).toBe(true);
    expect(s.stats.strength).toBe(20);
    expect(buy(TRAINING, s, 'whetstone')).toBe(false);
    expect(isGift(TRAINING, 'whetstone')).toBe(false);
    expect(isGift(TRAINING, 'bunko')).toBe(true);
  });

  it('회복 아이템은 가방에서 쓴다', () => {
    const s = createInitialState();
    s.fatigue = 50;
    buy(TRAINING, s, 'tonic');
    expect(useItem(TRAINING, s, 'tonic')).toBe(true);
    expect(s.fatigue).toBe(20);
    expect(useItem(TRAINING, s, 'tonic')).toBe(false);
  });

  it('○월 ○주차', () => {
    const p = findPeriod(TRAINING, 'p5_exchange')!;
    expect(calendar(p, 0)).toEqual({ month: 8, week: 1 });
    expect(calendar(p, 4)).toEqual({ month: 9, week: 1 });
  });

  it('육성 기간 10개, 모두 씬에서 쓰인다', () => {
    const used = new Set<string>();
    for (const s of SCENES) for (const n of s.nodes) if (n.type === 'training') used.add(n.period);
    expect(TRAINING.periods.length).toBe(10);
    for (const p of TRAINING.periods) expect(used.has(p.id), p.id).toBe(true);
  });
});

describe('엔딩 갤러리 기록', () => {
  it('본 엔딩은 한 번만, 세이브와 따로 남는다', async () => {
    const { recordEnding, seenEndings } = await import('../src/engine/save');
    const m = new Map<string, string>();
    const kv = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
    expect(seenEndings(kv)).toEqual([]);
    recordEnding('gojo_true', kv);
    recordEnding('gojo_true', kv);
    recordEnding('hidden_line', kv);
    expect(seenEndings(kv)).toEqual(['gojo_true', 'hidden_line']);
    m.set('kage-satsuki/endings', '깨진 값');
    expect(seenEndings(kv)).toEqual([]);
  });

  it('테스트 메뉴에서 2~5차 전투 25개를 모두 고를 수 있다', () => {
    const menu = SCENES.find((s) => s.id === 'test_ext_battles')!;
    const n = menu.nodes[0];
    expect(n.type === 'choice' && n.options.filter((o) => o.goto?.startsWith('test_x_')).length).toBe(25);
  });
});
