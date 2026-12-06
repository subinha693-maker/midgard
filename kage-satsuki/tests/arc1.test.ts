import { describe, expect, it } from 'vitest';
import { SCENES, START_SCENE } from '../src/data/index';
import { BATTLES } from '../src/data/battles';
import { TRAINING } from '../src/data/training';
import { Runner, validateScenes } from '../src/engine/runner';
import { createInitialState } from '../src/engine/state';
import type { BattleResult, GameState } from '../src/engine/types';

const RESULTS: BattleResult[] = ['win', 'perfect', 'lose', 'survive', 'faint'];

/** 처음(또는 지정 위치)부터 무작위로 골라 끝까지 진행. 지나간 씬 목록을 돌려준다 */
function play(seed: number, state = createInitialState(), start = START_SCENE, pick?: (sceneId: string, n: number) => number | undefined) {
  let x = seed;
  const rng = () => (x = (x * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) rng(); // 작은 seed 는 처음 몇 값이 0 근처라 버림
  const r = new Runner(SCENES, state, { scene: start, index: 0 });
  const seen = new Set<string>();
  let d = r.current();
  for (let i = 0; i < 5000 && d.kind !== 'end' && d.kind !== 'ending' && d.scene.id !== 'ch08_01'; i++) {
    seen.add(d.scene.id);
    if (d.kind === 'choice') {
      const k = pick?.(d.scene.id, d.options.length) ?? Math.floor(rng() * d.options.length);
      d = r.choose(d.options[Math.min(k, d.options.length - 1)].index);
    } else if (d.kind === 'battle') d = r.finishBattle(RESULTS[Math.floor(rng() * RESULTS.length)]);
    else if (d.kind === 'training') d = r.finishTraining();
    else d = r.advance();
  }
  seen.add(r.pos.scene);
  return { r, seen, ended: d.scene.id === 'ch08_01' };
}

describe('1차 아크', () => {
  it('데이터 점검: error 없음, 모르는 전투 id 없음', () => {
    const issues = validateScenes(SCENES, BATTLES.map((b) => b.id), TRAINING.periods.map((p) => p.id));
    expect(issues.filter((i) => i.level === 'error')).toEqual([]);
    expect(issues.filter((i) => i.message.includes('전투'))).toEqual([]);
  });

  it('무작위 200판 모두 챕터 8 (2차 아크) 까지 도착', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const { r, ended } = play(seed);
      expect(ended, `seed ${seed}`).toBe(true);
      expect(r.pos.scene).toContain('ch08_01');
    }
  });

  it('IF-흑: 플래그가 있으면 스쿠나 대사 씬을 지난다', () => {
    const s = createInitialState();
    s.flags.if_black = true;
    s.choices.juvenile = 'sword';
    const r = new Runner(SCENES, s, { scene: 'ch03_black', index: 0 });
    expect(r.current().scene.id).toBe('ch03_black');
  });

  it('IF-준페이: 조건을 채우면 열리고, 이기면 플래그', () => {
    const s: GameState = createInitialState();
    s.affection.itadori = 45;
    s.aesthetic = 3;
    s.choices.report = 'hide';
    const r = new Runner(SCENES, s, { scene: 'ch05_sister', index: 0 });
    let d = r.current();
    while (d.kind === 'line') d = r.advance();
    expect(d.scene.id).toBe('ch05_if');
    d = r.choose(0);
    expect(d.kind).toBe('battle');
    r.finishBattle('win');
    expect(r.state.flags.if_junpei).toBe(true);
    expect(r.state.affection.itadori).toBe(55);
  });

  it('IF-준페이: 이타도리 호감도가 모자라면 원작대로', () => {
    const s = createInitialState();
    s.aesthetic = 3;
    s.choices.report = 'hide';
    const r = new Runner(SCENES, s, { scene: 'ch05_sister', index: 0 });
    let d = r.current();
    while (d.kind === 'line' && d.scene.id === 'ch05_sister') d = r.advance();
    expect(d.scene.id).toBe('ch05_canon');
  });

  it('IF-보관실: 성향 20 이상이면 열린다', () => {
    const s = createInitialState();
    s.alignment = 30;
    let opened = false;
    for (let seed = 1; seed <= 30; seed++) { const p = play(seed, structuredClone(s), 'ch06_01'); if (p.seen.has('ch06_vault')) opened = true; }
    expect(opened).toBe(true);
  });

  it('IF-보관실: 조건이 없으면 열리지 않는다', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const s = createInitialState();
      s.alignment = -30;
      expect(play(seed, s, 'ch06_01').seen.has('ch06_vault')).toBe(false);
    }
  });
});
