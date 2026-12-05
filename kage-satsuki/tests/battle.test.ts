import { describe, expect, it } from 'vitest';
import { BATTLES, ENEMIES, findBattle } from '../src/data/battles';
import { SCENES } from '../src/data/index';
import { act, availableActions, battleEffects, createBattle, TUNING, type BattleDef } from '../src/engine/battle';
import { Runner } from '../src/engine/runner';
import { createInitialState } from '../src/engine/state';

const mid = () => 0.5; // 변동 없음, 목록 가운데 고름
const gs = createInitialState();

const def = (over: Partial<BattleDef> & Pick<BattleDef, 'enemy'>): BattleDef => ({
  id: 't',
  title: 't',
  mode: 'defeat',
  ...over,
});

const enabled = (b: ReturnType<typeof createBattle>, name: string) =>
  availableActions(b, gs).find((a) => a.action === name)?.enabled;

describe('은기척골', () => {
  it('다음 공격이 기습: 피해 2배, 게이지 크게 상승, 공격하면 해제', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 500 } }), mid);
    act(b, { type: 'stealth' }, gs, mid);
    expect(b.stealth).toBe(true);
    const before = b.enemyHp;
    act(b, { type: 'slash', part: '머리' }, gs, mid); // 약점 아님
    expect(before - b.enemyHp).toBe(TUNING.slash * 2);
    expect(b.gauge).toBe(TUNING.gauge.hit + TUNING.gauge.stealth);
    expect(b.stealth).toBe(false);
  });

  it('쿨다운 6턴, 연속 사용 불가', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 9999 }, cannotLose: true }), mid);
    act(b, { type: 'stealth' }, gs, mid); // 1턴
    let waited = 0;
    expect(enabled(b, 'stealth')).toBe(false); // 발동 중에는 다시 못 씀
    while (!enabled(b, 'stealth') && waited < 20) {
      // 첫 대기 턴에 공격해서 기척 해제, 그 뒤로는 방어
      act(b, waited === 0 ? { type: 'slash', part: '머리' } : { type: 'defend' }, gs, mid);
      waited++;
    }
    expect(waited).toBe(6);
  });

  it('half: 기습 효과 절반', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.maki_spar, hp: 500, counterChance: 0 } }), mid);
    act(b, { type: 'stealth' }, gs, mid);
    const weak = b.weakPart;
    const other = b.def.enemy.parts.find((p) => p !== weak)!;
    const before = b.enemyHp;
    act(b, { type: 'slash', part: other }, gs, mid);
    expect(before - b.enemyHp).toBe(Math.round(TUNING.slash * 1.5));
  });

  it('immune: 통하지 않고 대사가 나온다', () => {
    const b = createBattle(findBattle('test_miwa')!, mid);
    act(b, { type: 'stealth' }, gs, mid);
    expect(b.stealth).toBe(false);
    expect(b.log.join('\n')).toContain('안 보여도 상관없어요');
    expect(b.stealthCd).toBeGreaterThan(0);
  });

  it('until_touch: 접촉당한 뒤로는 무효', () => {
    const touchOnly = { ...ENEMIES.mahito_clone, moves: [{ name: '손바닥', power: 5, touch: true }] };
    const b = createBattle(def({ enemy: touchOnly }), mid);
    act(b, { type: 'defend' }, gs, mid);
    expect(b.touched).toBe(true);
    for (let i = 0; i < 7; i++) act(b, { type: 'defend' }, gs, mid);
    act(b, { type: 'stealth' }, gs, mid);
    expect(b.stealth).toBe(false);
  });

  it('접촉 전에는 숨으면 적이 못 찾는다', () => {
    const b = createBattle(findBattle('test_mahito')!, mid);
    act(b, { type: 'stealth' }, gs, mid);
    expect(b.playerHp).toBe(b.playerMax);
    expect(b.log.at(-1)).toContain('찾지 못했다');
  });
});

describe('해부도 · 예술적 일격', () => {
  it('해부도로 약점 공개, 약점을 베면 게이지 크게 상승', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 500 } }), mid);
    act(b, { type: 'anatomy' }, gs, mid);
    expect(b.weakKnown).toBe(true);
    const g = b.gauge;
    act(b, { type: 'slash', part: b.weakPart }, gs, mid);
    expect(b.gauge - g).toBe(TUNING.gauge.weak);
  });

  it('게이지가 차야 쓸 수 있고, 약점에 성공하면 perfect + 미학', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 60 } }), mid);
    expect(enabled(b, 'art')).toBe(false);
    b.gauge = 100;
    expect(enabled(b, 'art')).toBe(true);
    act(b, { type: 'slash', part: b.weakPart }, gs, mid); // 22
    b.gauge = 100;
    act(b, { type: 'art', part: b.weakPart }, gs, mid); // 48 → 쓰러짐
    expect(b.result).toBe('perfect');
    expect(battleEffects(b)).toContainEqual({ aesthetic: 1 });
  });

  it('일격 없이 이기면 win', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 20 } }), mid);
    act(b, { type: 'slash', part: b.weakPart }, gs, mid);
    expect(b.result).toBe('win');
  });
});

describe('승패와 생존전', () => {
  it('체력 0이면 lose (게임오버 아님)', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 9999, moves: [{ name: 'x', power: 60 }] } }), mid);
    act(b, { type: 'defend' }, gs, mid);
    act(b, { type: 'slash', part: '머리' }, gs, mid);
    act(b, { type: 'slash', part: '머리' }, gs, mid);
    expect(b.result).toBe('lose');
  });

  it('질 수 없는 전투는 체력이 1 아래로 안 내려감', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 9999, moves: [{ name: 'x', power: 200 }] }, cannotLose: true }), mid);
    act(b, { type: 'slash', part: '머리' }, gs, mid);
    expect(b.playerHp).toBe(1);
    expect(b.result).toBeUndefined();
  });

  it('스쿠나 6턴 방어로 버티면 survive, 아니면 faint', () => {
    const b = createBattle(findBattle('test_sukuna')!, mid);
    for (let i = 0; i < 6 && !b.result; i++) act(b, { type: 'defend' }, gs, mid);
    expect(b.result).toBe('survive');
    const c = createBattle(findBattle('test_sukuna')!, mid);
    for (let i = 0; i < 6 && !c.result; i++) act(c, { type: 'slash', part: '목' }, gs, mid);
    expect(c.result).toBe('faint');
  });

  it('IF-흑: 조건을 채우면 마지막 턴에만 나오고, 생존해야 플래그가 켜짐', () => {
    const s = createInitialState();
    s.choices.juvenile = 'sword';
    s.alignment = -20;
    const b = createBattle(findBattle('test_sukuna')!, mid);
    for (let i = 0; i < 5; i++) {
      expect(availableActions(b, s).some((a) => a.action === 'extra')).toBe(false);
      act(b, { type: 'defend' }, s, mid);
    }
    const extra = availableActions(b, s).find((a) => a.action === 'extra');
    expect(extra?.label).toBe('그 틈을 벤다');
    act(b, { type: 'extra', index: extra!.index! }, s, mid);
    expect(b.result).toBe('survive');
    expect(battleEffects(b)).toContainEqual({ flag: { if_black: true } });
    // 조건 미충족이면 안 보임
    const c = createBattle(findBattle('test_sukuna')!, mid);
    for (let i = 0; i < 5; i++) act(c, { type: 'defend' }, gs, mid);
    expect(availableActions(c, gs).some((a) => a.action === 'extra')).toBe(false);
  });
});

describe('씬 연결', () => {
  it('전투 결과가 battles 에 기록되고 효과가 적용된 뒤 씬이 이어진다', () => {
    const r = new Runner(SCENES, createInitialState(), { scene: 'test_b_maki', index: 0 });
    expect(r.current().kind).toBe('battle');
    const next = r.finishBattle('perfect', [{ aesthetic: 1 }]);
    expect(r.state.battles.test_maki).toBe('perfect');
    expect(r.state.aesthetic).toBe(1);
    expect(next.scene.id).toBe('test_b_perfect');
  });

  it('테스트 씬의 전투 id 는 모두 데이터에 있다', () => {
    const ids = BATTLES.map((b) => b.id);
    for (const s of SCENES) for (const n of s.nodes) if (n.type === 'battle') expect(ids).toContain(n.battleId);
  });

  it('무작위로 끝까지 싸워도 항상 결과가 난다', () => {
    for (const d of BATTLES) {
      for (let seed = 1; seed <= 30; seed++) {
        let x = seed;
        const rng = () => ((x = (x * 16807) % 2147483647) / 2147483647);
        const b = createBattle(d, rng);
        for (let i = 0; i < 300 && !b.result; i++) {
          const acts = availableActions(b, gs).filter((a) => a.enabled);
          const a = acts[Math.floor(rng() * acts.length)];
          const part = d.enemy.parts[Math.floor(rng() * d.enemy.parts.length)];
          if (a.action === 'slash' || a.action === 'art') act(b, { type: a.action, part }, gs, rng);
          else if (a.action === 'extra') act(b, { type: 'extra', index: a.index! }, gs, rng);
          else act(b, { type: a.action } as never, gs, rng);
        }
        expect(b.result, d.id).toBeDefined();
      }
    }
  });
});
