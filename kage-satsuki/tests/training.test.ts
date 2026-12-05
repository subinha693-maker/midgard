import { describe, expect, it } from 'vitest';
import { BATTLES, ENEMIES, findBattle } from '../src/data/battles';
import { SCENES } from '../src/data/index';
import { TRAINING } from '../src/data/training';
import {
  act,
  availableActions,
  blackFlashWindow,
  createBattle,
  derived,
  TUNING,
  type BattleDef,
} from '../src/engine/battle';
import { Runner, validateScenes } from '../src/engine/runner';
import { createInitialState, normalizeState } from '../src/engine/state';
import {
  availableChars,
  buy,
  endWeek,
  findPeriod,
  giveGift,
  invitable,
  paintingValue,
  runSlot,
  slotOptions,
  takeMilestone,
  talk,
  topicChoices,
  TRAIN_TUNING,
} from '../src/engine/training';
import type { GameState } from '../src/engine/types';

const D = TRAINING;
const mid = () => 0.5;
const seq = (seed: number) => {
  let x = seed;
  const r = () => (x = (x * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) r();
  return r;
};
const p1 = findPeriod(D, 'p1_enroll')!;
const p5 = findPeriod(D, 'p5_exchange')!;

describe('상태 확장', () => {
  it('예전 저장 파일도 육성 변수가 채워진다', () => {
    const old = { affection: { maki: 10 }, alignment: 3 } as unknown as Partial<GameState>;
    const s = normalizeState(old);
    expect(s.stats.strength).toBe(0);
    expect(s.money).toBe(3000);
    expect(s.notebook).toEqual({});
    expect(s.affection.maki).toBe(10);
  });

  it('스탯 0~999, 피로·스트레스 0~100 으로 clamp', () => {
    const s = normalizeState({ ...createInitialState(), stats: { technique: 2000, energy: -5, barrier: 1, stamina: 1, strength: 1 }, fatigue: 140, stress: -3 });
    expect(s.stats.technique).toBe(999);
    expect(s.stats.energy).toBe(0);
    expect(s.fatigue).toBe(100);
    expect(s.stress).toBe(0);
  });
});

describe('스케줄', () => {
  it('훈련: 고른 스탯이 오르고 피로·스트레스가 쌓인다', () => {
    const s = createInitialState();
    const r = runSlot(D, p1, s, { kind: 'train', option: 'strength' }, mid);
    expect(r.gains.strength).toBe(22);
    expect(s.stats.strength).toBe(22);
    expect(s.fatigue).toBe(16);
    expect(s.stress).toBe(7);
  });

  it('체력이 높으면 피로가 덜 쌓이고, 피로가 많으면 효율이 떨어진다', () => {
    const s = createInitialState();
    s.stats.stamina = 999;
    runSlot(D, p1, s, { kind: 'train', option: 'strength' }, mid);
    expect(s.fatigue).toBe(Math.round(16 * 0.6));
    const t = createInitialState();
    t.fatigue = 80;
    const r = runSlot(D, p1, t, { kind: 'train', option: 'strength' }, mid);
    expect(r.gains.strength).toBe(Math.round(22 * TRAIN_TUNING.tiredMult));
  });

  it('외출은 금요일·주말만, 임무 등급은 기간에 따라 열린다', () => {
    const s = createInitialState();
    const kinds = (slot: number) => slotOptions(D, p1, slot, s).map((g) => g.kind);
    expect(kinds(0)).not.toContain('outing');
    expect(kinds(2)).toContain('outing');
    expect(kinds(3)).toEqual(['mission', 'outing', 'rest']);
    const ranks = (p: typeof p1) => slotOptions(D, p, 0, s).find((g) => g.kind === 'mission')!.options.map((o) => o.id);
    expect(ranks(p1)).toEqual(['m4']);
    expect(ranks(p5)).toEqual(['m4', 'm3', 'm2', 'm1']);
  });

  it('임무 성공이면 보수, 실패면 부상 (피로 +25)', () => {
    const s = createInitialState();
    const ok = runSlot(D, p1, s, { kind: 'mission', option: 'm4' }, () => 0.01);
    expect(ok.mission?.success).toBe(true);
    expect(s.money).toBe(3000 + 2000);
    const t = createInitialState();
    const bad = runSlot(D, p5, t, { kind: 'mission', option: 'm1' }, () => 0.99);
    expect(bad.mission?.success).toBe(false);
    expect(t.fatigue).toBeGreaterThanOrEqual(25);
  });

  it('동행하면 반드시 만나고, 휴식 그림은 초상화 한 장', () => {
    const s = createInitialState();
    expect(runSlot(D, p1, s, { kind: 'mission', option: 'm4', partner: 'itadori' }, mid).met).toBe('itadori');
    runSlot(D, p1, s, { kind: 'rest', option: 'paint' }, () => 0.99);
    expect(s.paintings).toBe(1);
  });

  it('미술관은 입장료가 있고 돈이 모자라면 못 고른다', () => {
    const s = createInitialState();
    s.money = 500;
    const outing = slotOptions(D, p1, 3, s).find((g) => g.kind === 'outing')!;
    expect(outing.options.map((o) => o.id)).not.toContain('museum');
  });
});

describe('주간 결산', () => {
  it('용돈 지급, 피로 회복', () => {
    const s = createInitialState();
    s.fatigue = 30;
    const rep = endWeek(s, mid);
    expect(s.money).toBe(3000 + TRAIN_TUNING.allowance);
    expect(rep.recovered).toBe(10);
    expect(s.fatigue).toBe(20);
    expect(s.week).toBe(1);
  });

  it('피로 100: 쓰러지고 다음 주 첫 칸 강제 휴식', () => {
    const s = createInitialState();
    s.fatigue = 100;
    expect(endWeek(s, mid).faint).toBe(true);
    expect(s.forcedRest).toBe(true);
  });

  it('스트레스 100: 폭주, 성향이 가문 쪽으로 · 그림 한 장 찢음', () => {
    const s = createInitialState();
    s.stress = 100;
    s.paintings = 2;
    expect(endWeek(s, mid).outburst).toBe(true);
    expect(s.alignment).toBe(TRAIN_TUNING.outburstAlignment);
    expect(s.paintings).toBe(1);
  });
});

describe('대화 · 선물', () => {
  it('화제 3개에 좋아하는 것과 싫어하는 것이 하나씩 섞인다', () => {
    for (let i = 1; i < 20; i++) {
      const ids = topicChoices(D, 'fushiguro', seq(i)).map((t) => t.id);
      expect(new Set(ids).size).toBe(3);
      expect(ids.some((t) => ['books', 'animals'].includes(t))).toBe(true);
      expect(ids).toContain('clan');
    }
  });

  it('좋아함 +4 (수첩에 화제와 선물 힌트), 보통 +1, 싫어함 −3', () => {
    const s = createInitialState();
    const r = talk(D, s, 'itadori', 'movie', mid);
    expect(r.delta).toBe(4);
    expect(s.notebook.itadori).toEqual(['like:movie', 'gift:movie_ticket']);
    expect(talk(D, s, 'itadori', 'weather', mid).delta).toBe(1);
    expect(talk(D, s, 'itadori', 'family', mid).delta).toBe(-3);
    expect(s.affection.itadori).toBe(4 + 1 - 3);
  });

  it('선물: 최애 +10, 같은 인물에게 주 1회, 다음 주엔 다시 가능', () => {
    const s = createInitialState();
    s.money = 10000;
    expect(buy(D, s, 'movie_ticket')).toBe(true);
    expect(buy(D, s, 'movie_ticket')).toBe(true);
    expect(s.money).toBe(10000 - 3600);
    expect(giveGift(D, s, 'itadori', 'movie_ticket')?.delta).toBe(10);
    expect(giveGift(D, s, 'itadori', 'movie_ticket')).toBeNull();
    endWeek(s, mid);
    expect(giveGift(D, s, 'itadori', 'movie_ticket')?.tier).toBe('fav');
    expect(s.inventory.movie_ticket).toBeUndefined();
  });

  it('싫어하는 선물 −5, 흉한 물건은 수첩에 별로라고 남는다', () => {
    const s = createInitialState();
    s.affection.kugisaki = 20;
    buy(D, s, 'ugly_keyholder');
    const r = giveGift(D, s, 'kugisaki', 'ugly_keyholder')!;
    expect(r.delta).toBe(-5);
    expect(s.notebook.kugisaki).toContain('nogift:ugly_keyholder');
  });

  it('초상화는 누구에게나 좋아함 이상, 미학에 비례', () => {
    const s = createInitialState();
    s.paintings = 1;
    expect(paintingValue(s)).toBe(TRAIN_TUNING.gift.like);
    s.aesthetic = 10;
    expect(paintingValue(s)).toBe(TRAIN_TUNING.gift.fav);
    expect(giveGift(D, s, 'nanami', 'painting')?.delta).toBe(10);
    expect(s.paintings).toBe(0);
  });

  it('호감도 단계 이벤트는 단계마다 한 번씩', () => {
    const s = createInitialState();
    s.affection.maki = 45;
    expect(takeMilestone(D, s, 'maki')?.level).toBe(20);
    expect(takeMilestone(D, s, 'maki')?.level).toBe(40);
    expect(takeMilestone(D, s, 'maki')).toBeNull();
  });

  it('인물 6명 × 4단계 = 24개 이벤트에 대사가 있다', () => {
    let n = 0;
    for (const p of D.people) for (const lv of TRAIN_TUNING.milestoneLevels) if (p.milestones[lv]?.length) n++;
    expect(n).toBe(24);
  });

  it('주말 약속은 호감도 60 이상', () => {
    const s = createInitialState();
    s.affection.gojo = 60;
    expect(invitable(D, p1, s)).toEqual(['gojo']);
  });

  it('교류회 준비 기간의 이타도리는 숨겨 준 경우에만', () => {
    const s = createInitialState();
    expect(availableChars(D, p5, s)).not.toContain('itadori');
    s.choices.report = 'hide';
    expect(availableChars(D, p5, s)).toContain('itadori');
  });

  it('데이터: 선물·화제 id 가 모두 존재', () => {
    const items = D.items.map((i) => i.id);
    const topics = D.topics.map((t) => t.id);
    for (const p of D.people) {
      for (const g of [...p.favGifts, ...p.likedGifts, ...p.dislikedGifts, ...Object.values(p.topicGiftHint)]) expect(items, p.id).toContain(g);
      for (const t of [...p.likedTopics, ...p.dislikedTopics]) expect(topics, p.id).toContain(t);
    }
    for (const sh of D.shops) for (const i of sh.items) expect(items).toContain(i);
  });
});

describe('육성 전체', () => {
  it('씬에서 육성 노드를 만나면 멈추고, 끝나면 다음 챕터로', () => {
    expect(validateScenes(SCENES, BATTLES.map((b) => b.id), D.periods.map((p) => p.id)).filter((i) => i.level === 'error')).toEqual([]);
    const r = new Runner(SCENES, createInitialState(), { scene: 'tr_p1', index: 0 });
    let d = r.advance();
    expect(d.kind).toBe('training');
    d = r.finishTraining();
    expect(d.scene.id).toBe('ch02_01');
  });

  it('1~2 기간(3주)에 이타도리만 공략하면 IF-준페이 조건(40)에 닿는다', () => {
    const s = createInitialState();
    const rng = seq(3);
    for (const period of [p1, findPeriod(D, 'p2_first')!]) {
      for (let w = 0; w < period.weeks; w++) {
        for (let slot = 0; slot < 4; slot++) {
          const plan = slot === 3 ? { kind: 'outing' as const, option: 'downtown' } : { kind: 'mission' as const, option: 'm4', partner: 'itadori' };
          const r = runSlot(D, period, s, plan, rng);
          if (r.shop && s.money >= 1800) buy(D, s, 'movie_ticket');
          if (r.met === 'itadori') {
            talk(D, s, 'itadori', 'movie', rng);
            if (s.inventory.movie_ticket) giveGift(D, s, 'itadori', 'movie_ticket');
          }
        }
        endWeek(s, rng);
      }
    }
    expect(s.affection.itadori).toBeGreaterThanOrEqual(40);
  });
});

describe('전투 확장', () => {
  const gs0 = createInitialState();
  const def = (over: Partial<BattleDef> & Pick<BattleDef, 'enemy'>): BattleDef => ({ id: 't', title: 't', mode: 'defeat', ...over });
  const withStats = (st: Partial<GameState['stats']>) => {
    const s = createInitialState();
    Object.assign(s.stats, st);
    return s;
  };

  it('스탯 0 이면 예전 수치 그대로', () => {
    const d0 = derived(gs0.stats);
    expect(d0.slash).toBe(TUNING.slash);
    expect(d0.ceMax).toBe(40);
    expect(d0.stealthCd).toBe(6);
    expect(createBattle(findBattle('test_maki')!, mid).playerMax).toBe(100);
  });

  it('근력은 베기 피해, 체력은 최대 HP, 주력량은 최대 주력', () => {
    const s = withStats({ strength: 400, stamina: 400, energy: 400 });
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 999 } }), mid, s);
    expect(b.playerMax).toBe(150);
    expect(b.ceMax).toBe(80);
    act(b, { type: 'slash', part: '머리' }, s, mid);
    expect(999 - b.enemyHp).toBe(24); // 14 + 400/40
  });

  it('술식은 은기척골 쿨다운을 줄인다 (6 → 4)', () => {
    expect(derived(withStats({ technique: 300 }).stats).stealthCd).toBe(5);
    expect(derived(withStats({ technique: 999 }).stats).stealthCd).toBe(4);
  });

  it('흑섬: 창 안에서 누르면 2.5배 + 존 3턴, 밖이면 보통', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 999 } }), mid, gs0);
    const w = blackFlashWindow(b);
    act(b, { type: 'slash', part: '머리', timing: w.center }, gs0, mid);
    expect(999 - b.enemyHp).toBe(Math.round(14 * 2.5));
    expect(b.blackFlashes).toBe(1);
    expect(b.zone).toBe(TUNING.blackFlash.zoneTurns - 1); // 턴 끝에서 1 줄어듦
    expect(blackFlashWindow(b).width).toBeGreaterThan(TUNING.blackFlash.window);
    const c = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 999 } }), mid, gs0);
    act(c, { type: 'slash', part: '머리', timing: 0 }, gs0, mid);
    expect(999 - c.enemyHp).toBe(14);
  });

  it('은기척골은 주력을 쓴다. 모자라면 못 쓴다', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 999 } }), mid, gs0);
    b.ce = 5;
    expect(availableActions(b, gs0).find((a) => a.action === 'stealth')?.enabled).toBe(false);
    b.ce = 40;
    act(b, { type: 'stealth' }, gs0, mid);
    expect(b.ce).toBe(40 - TUNING.ce.stealth + TUNING.ce.regen);
  });

  it('속박 · 은기척골 봉인: 베기 1.5배, 은기척골 불가', () => {
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 999 } }), mid, gs0, 'no_stealth');
    expect(availableActions(b, gs0).find((a) => a.action === 'stealth')?.enabled).toBe(false);
    act(b, { type: 'slash', part: '머리' }, gs0, mid);
    expect(999 - b.enemyHp).toBe(21);
  });

  it('영역전개는 방어로 못 막고 간이영역으로 막는다', () => {
    const domainDef = findBattle('test_domain')!;
    const b = createBattle(domainDef, mid, gs0);
    for (let i = 0; i < 3; i++) act(b, { type: 'defend' }, gs0, mid);
    const hp = b.playerHp;
    act(b, { type: 'defend' }, gs0, mid); // 4턴: 영역전개
    expect(hp - b.playerHp).toBe(34);
    const s = withStats({ barrier: 200 });
    const c = createBattle(domainDef, mid, s);
    for (let i = 0; i < 3; i++) act(c, { type: 'defend' }, s, mid);
    const hp2 = c.playerHp;
    act(c, { type: 'simple_domain' }, s, mid);
    expect(c.playerHp).toBe(hp2);
    expect(c.log.at(-1)).toContain('간이영역');
  });

  it('기술은 스탯 기준치에서 열린다', () => {
    const b = createBattle(findBattle('test_lesser')!, mid, gs0);
    const names = availableActions(b, gs0).map((a) => a.action);
    expect(names).not.toContain('reveal');
    expect(names).not.toContain('simple_domain');
    const s = withStats({ technique: 200, barrier: 150 });
    const c = createBattle(findBattle('test_lesser')!, mid, s);
    const names2 = availableActions(c, s).map((a) => a.action);
    expect(names2).toContain('reveal');
    expect(names2).toContain('simple_domain');
  });

  it('술식 공개 뒤 기습 배율이 오른다', () => {
    const s = withStats({ technique: 200 });
    const b = createBattle(def({ enemy: { ...ENEMIES.lesser_curse, hp: 999 } }), mid, s);
    act(b, { type: 'reveal' }, s, mid);
    act(b, { type: 'stealth' }, s, mid);
    const before = b.enemyHp;
    act(b, { type: 'slash', part: '머리' }, s, () => 0.9); // 예상 반격 없음
    const mult = 2 + (200 / 999) * 0.5 + 0.5;
    expect(before - b.enemyHp).toBe(Math.round(Math.round(14 + (0.9 * 2 - 1) * 3) * mult));
  });

  it('지원 요청: 호감도 40 이상 동료, 전투당 1회', () => {
    const b = createBattle(findBattle('test_support')!, mid, gs0);
    expect(availableActions(b, gs0).some((a) => a.action === 'support')).toBe(false);
    const s = createInitialState();
    s.affection.maki = 40;
    const sup = availableActions(b, s).filter((a) => a.action === 'support');
    expect(sup.map((a) => a.ally)).toEqual(['maki']);
    act(b, { type: 'support', ally: 'maki' }, s, mid);
    expect(b.enemyMax - b.enemyHp).toBe(TUNING.supportDamage);
    expect(availableActions(b, s).find((a) => a.action === 'support')?.enabled).toBe(false);
  });
});
