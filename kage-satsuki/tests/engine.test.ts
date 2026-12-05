import { describe, expect, it } from 'vitest';
import { ConditionError, compileCondition, evalCondition } from '../src/engine/condition';
import { placeholderScene, Runner, validateScenes } from '../src/engine/runner';
import { listSlots, loadSlot, saveSlot, type KV } from '../src/engine/save';
import { applyEffect, createInitialState, topRouteChar } from '../src/engine/state';
import { SCENES, TEST_START_SCENE } from '../src/data/index';
import type { Scene } from '../src/engine/types';

describe('조건식', () => {
  const s = createInitialState();
  s.aesthetic = 3;
  s.affection.itadori = 45;
  s.alignment = -12;
  s.choices.report = 'hide';
  s.battles.ch6 = 'perfect';
  s.flags.if_black = true;

  it.each([
    ["aesthetic >= 3 && affection.itadori >= 40 && choices.report == 'hide'", true],
    ['alignment <= -10', true],
    ['alignment < -12', false],
    ['flags.if_black', true],
    ['!flags.if_junpei', true],
    ['battles.ch6 == "perfect" || aesthetic == 10', true],
    ['(aesthetic > 5 || alignment > 0) && true', false],
    ['battles.ch28 == "lose"', false], // 없는 값
    ['battles.ch28 != "lose"', true],
    ['choices.unknown >= 1', false],
    ['ifCount == 1', true],
    ["topChar == 'itadori' && topAffection == 45", true],
    ['', true],
  ])('%s → %s', (src, want) => {
    expect(evalCondition(src, s)).toBe(want);
  });

  it('문법 오류는 예외', () => {
    expect(() => compileCondition('aesthetic >= ')).toThrow(ConditionError);
    expect(() => compileCondition('a == (b')).toThrow(ConditionError);
    expect(() => compileCondition('a = 1')).toThrow(ConditionError);
    expect(() => compileCondition("a == 'x")).toThrow(ConditionError);
  });

  it('eval 같은 코드 실행은 안 됨', () => {
    expect(() => compileCondition('alert(1)')).toThrow(ConditionError);
  });
});

describe('상태', () => {
  it('수치는 범위 안으로 clamp', () => {
    const s = createInitialState();
    applyEffect(s, { affection: { gojo: 150, maki: -20 }, alignment: -80, aesthetic: 12 });
    expect(s.affection.gojo).toBe(100);
    expect(s.affection.maki).toBe(0);
    expect(s.alignment).toBe(-50);
    expect(s.aesthetic).toBe(10);
  });

  it('호감도 1위 동점이면 eve_pick', () => {
    const s = createInitialState();
    s.affection.maki = 50;
    s.affection.gojo = 50;
    expect(topRouteChar(s)).toBe('maki');
    s.choices.eve_pick = 'gojo';
    expect(topRouteChar(s)).toBe('gojo');
    s.choices.eve_pick = 'itadori'; // 동점자가 아니면 무시
    expect(topRouteChar(s)).toBe('maki');
  });
});

describe('씬 진행', () => {
  const scenes: Scene[] = [
    {
      id: 'a',
      chapter: 1,
      title: 'A',
      nodes: [
        { type: 'line', speaker: 'x', text: '1' },
        { type: 'effect', effect: { aesthetic: 2 } },
        {
          type: 'choice',
          options: [
            { label: '보통', effect: { alignment: 10 } },
            { label: '숨은', if: 'aesthetic >= 3', goto: 'secret' },
          ],
        },
        { type: 'branch', cases: [{ if: 'alignment >= 10', goto: 'b' }], else: 'c' },
      ],
    },
    { id: 'b', chapter: 1, title: 'B', nodes: [{ type: 'battle', battleId: 'ch1', goto: { lose: 'c' } }, { type: 'goto', scene: 'nowhere' }] },
    { id: 'c', chapter: 1, title: 'C', nodes: [{ type: 'line', speaker: '', text: 'C' }] },
  ];

  it('대사 → 효과 → 선택지(숨은 선택지 숨김) → 분기 → 전투 → 준비 중', () => {
    const r = new Runner(scenes, createInitialState(), { scene: 'a', index: 0 });
    expect(r.current().kind).toBe('line');
    const d = r.advance();
    expect(d.kind).toBe('choice');
    if (d.kind === 'choice') expect(d.options.map((o) => o.option.label)).toEqual(['보통']);
    expect(r.state.aesthetic).toBe(2);
    const b = r.choose(0);
    expect(b.kind).toBe('battle');
    expect(r.pos.scene).toBe('b');
    const after = r.finishBattle('win'); // win 은 goto 없음 → 다음 노드 → 없는 씬
    expect(r.state.battles.ch1).toBe('win');
    expect(after.scene.title).toBe('준비 중');
    expect(r.log.map((l) => l.text)).toEqual(['1', '보통']);
  });

  it('조건 맞으면 숨은 선택지가 보이고 고를 수 있다', () => {
    const st = createInitialState();
    st.aesthetic = 1;
    const r = new Runner(scenes, st, { scene: 'a', index: 0 });
    const d = r.advance();
    if (d.kind !== 'choice') throw new Error();
    expect(d.options.length).toBe(2);
    const next = r.choose(1);
    expect(next.scene.id).toContain('secret');
  });

  it('전투 패배 goto', () => {
    const r = new Runner(scenes, createInitialState(), { scene: 'b', index: 0 });
    r.finishBattle('lose');
    expect(r.pos.scene).toBe('c');
  });

  it('준비 중 씬', () => {
    expect(placeholderScene('ch09').nodes.length).toBeGreaterThan(0);
  });
});

describe('실제 데이터', () => {
  it('데이터 점검에 error 없음', () => {
    const errors = validateScenes(SCENES).filter((i) => i.level === 'error');
    expect(errors).toEqual([]);
  });

  it('테스트 씬을 처음부터 끝까지 돌릴 수 있다 (첫 선택지만 고름)', () => {
    const r = new Runner(SCENES, createInitialState(), { scene: TEST_START_SCENE, index: 0 });
    let d = r.current();
    for (let i = 0; i < 3000 && d.kind !== 'end'; i++) {
      if (d.kind === 'choice') {
        // 전투 메뉴에서는 마지막 '그만하기' 를 고른다
        const o = d.scene.id === 'test_04_battles' ? d.options.at(-1)! : d.options[0];
        d = r.choose(o.index);
      }
      else if (d.kind === 'battle') d = r.finishBattle('win');
      else if (d.kind === 'training') d = r.finishTraining();
      else d = r.advance();
    }
    expect(d.kind).toBe('end');
    expect(r.state.choices.test_bow).toBe('bow');
    expect(r.state.choices.greeting).toBe('polite'); // 테스트 씬 뒤 챕터 1부터 7까지 이어짐
    expect(r.pos.scene).toContain('ch08_01');
  });

  it('가문 쪽 선택이면 숨은 선택지 → 가문 분기', () => {
    const r = new Runner(SCENES, createInitialState(), { scene: 'test_02_choice', index: 0 });
    let d = r.advance();
    if (d.kind !== 'choice') throw new Error();
    d = r.choose(2); // 경계 → 성향 -10
    d = r.advance();
    if (d.kind !== 'choice') throw new Error();
    expect(d.options.length).toBe(3);
    d = r.choose(2); // 칼자루 → 성향 -15
    expect(r.pos.scene).toBe('test_03_clan');
  });
});

describe('저장', () => {
  const mem = (): KV => {
    const m = new Map<string, string>();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  };

  it('3슬롯 저장·불러오기', () => {
    const store = mem();
    const st = createInitialState();
    st.affection.maki = 30;
    st.flags.if_vault = true;
    saveSlot(1, { sceneTitle: 't', chapter: 4, state: st, pos: { scene: 'x', index: 2 }, log: [] }, store);
    const slots = listSlots(store);
    expect(slots.length).toBe(3);
    expect(slots[0]).toBeNull();
    const d = loadSlot(1, store)!;
    expect(d.state.affection.maki).toBe(30);
    expect(d.state.flags.if_vault).toBe(true);
    expect(d.state.affection.nanami).toBe(0);
    expect(d.pos).toEqual({ scene: 'x', index: 2 });
  });
});
