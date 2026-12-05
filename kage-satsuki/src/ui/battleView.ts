// 전투 화면. 계산은 engine/battle.ts, 여기는 그리기와 입력만.

import { findCharacter } from '../data/characters';
import { act, availableActions, battleEffects, createBattle, TUNING, type Action, type BattleDef, type BattleState } from '../engine/battle';
import type { BattleResult, Effect, GameState } from '../engine/types';
import { h } from './dom';

const RESIST_LABEL = {
  none: '기척을 못 느낌',
  half: '감각으로 반쯤 읽음',
  immune: '은기척골이 통하지 않음',
  until_touch: '접촉 전까지만 통함',
};

const RESULT_TEXT: Record<BattleResult, string> = {
  perfect: '완성 — 예술적 일격으로 끝냈다',
  win: '승리',
  lose: '패배 — 이야기는 그대로 이어진다',
  survive: '생존 — 끝까지 버텼다',
  faint: '기절 — 이야기는 그대로 이어진다',
};

function face(name: string | undefined, fallback: string, cls: string) {
  const ch = name ? findCharacter(name) : undefined;
  const box = h(`div.${cls}`, { style: `background:linear-gradient(180deg, ${(ch?.color ?? '#6b4a3a')}99, #1c120ee6)` }, fallback);
  if (ch?.image) {
    const img = h('img', { src: ch.image, alt: '' });
    img.onload = () => box.replaceChildren(img);
  }
  return box;
}

function meter(value: number, max: number, cls: string) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return h('div.meter.' + cls, {}, h('div.meter-fill', { style: `width:${pct}%` }));
}

export function mountBattle(
  host: HTMLElement,
  def: BattleDef,
  gs: GameState,
  onDone: (result: BattleResult, effects: Effect[]) => void,
) {
  const b: BattleState = createBattle(def);
  let picking: 'slash' | 'art' | null = null;
  const panel = h('div.panel.battle', { onclick: (e: Event) => e.stopPropagation() });
  host.append(panel);

  const doAct = (a: Action) => {
    picking = null;
    act(b, a, gs);
    draw();
  };

  function draw() {
    const e = def.enemy;
    const survive = def.mode === 'survive';
    const turnText = survive ? `버티기 ${Math.min(b.turn, def.turns ?? 6)} / ${def.turns ?? 6}` : `${b.turn}턴`;

    const enemyRow = h(
      'div.b-row',
      {},
      face(e.portrait, e.name, 'b-face'),
      h(
        'div.b-info',
        {},
        h('div.b-name', {}, e.name, h('span.b-tag', {}, RESIST_LABEL[e.stealthResistance])),
        b.enemyMax === Infinity
          ? h('div.b-sub', {}, '쓰러뜨릴 수 없다. 버텨라.')
          : h('div', {}, meter(b.enemyHp, b.enemyMax, 'hp-e'), h('div.b-sub', {}, `체력 ${b.enemyHp} / ${b.enemyMax}`)),
        h('div.b-sub', {}, '약점: ', h('b', {}, b.weakKnown ? b.weakPart : '???'), b.touched ? ' · 접촉됨' : ''),
      ),
    );

    const chips = [
      b.stealth ? h('span.chip.on', {}, '기척 없음 · 다음 공격 기습') : null,
      b.stealthCd > 0 && !b.stealth ? h('span.chip', {}, `은기척골 ${b.stealthCd}턴 뒤`) : null,
      b.defending ? h('span.chip', {}, '방어') : null,
      b.artSuccess ? h('span.chip.on', {}, `예술적 일격 ${b.artSuccess}`) : null,
    ];
    const playerRow = h(
      'div.b-row',
      {},
      face('사츠키', '사츠키', 'b-face.small'),
      h(
        'div.b-info',
        {},
        h('div.b-name', {}, '사츠키'),
        meter(b.playerHp, b.playerMax, 'hp-p'),
        h('div.b-sub', {}, `체력 ${b.playerHp} / ${b.playerMax}`),
        meter(b.gauge, TUNING.gauge.max, 'gauge' + (b.gauge >= TUNING.gauge.max ? '.full' : '')),
        h('div.b-sub', {}, `일격 게이지 ${Math.floor(b.gauge)}%`),
        h('div.chips', {}, chips),
      ),
    );

    const log = h('div.b-log', {}, b.log.slice(-5).map((l, i, arr) => h('p' + (i === arr.length - 1 ? '.last' : ''), {}, l)));

    let controls: HTMLElement;
    if (b.result) {
      const effects = battleEffects(b);
      controls = h(
        'div.b-result',
        {},
        h('div.b-result-title.' + b.result, {}, RESULT_TEXT[b.result]),
        b.artSuccess ? h('p.muted', {}, `미학 +${b.artSuccess}`) : null,
        h('div.btn-row', {}, h('button.primary', { onclick: () => { panel.remove(); onDone(b.result!, effects); } }, '계속')),
      );
    } else if (picking) {
      const mode = picking;
      controls = h(
        'div',
        {},
        h('p.b-prompt', {}, mode === 'art' ? '어디에 선을 그을까?' : '어디를 벨까?'),
        h(
          'div.b-actions',
          {},
          e.parts.map((part) =>
            h('button' + (b.weakKnown && part === b.weakPart ? '.weak' : ''), { onclick: () => doAct({ type: mode, part }) }, part),
          ),
          h('button.ghost', { onclick: () => { picking = null; draw(); } }, '취소'),
        ),
      );
    } else {
      controls = h(
        'div.b-actions',
        {},
        availableActions(b, gs).map((a) =>
          h(
            'button' + (a.action === 'art' && a.enabled ? '.primary' : '') + (a.action === 'extra' ? '.extra' : ''),
            {
              disabled: !a.enabled,
              onclick: () => {
                if (a.action === 'slash' || a.action === 'art') {
                  picking = a.action;
                  draw();
                } else if (a.action === 'extra') doAct({ type: 'extra', index: a.index! });
                else doAct({ type: a.action } as Action);
              },
            },
            h('span', {}, a.label),
            a.note ? h('small', {}, a.note) : null,
          ),
        ),
      );
    }

    panel.replaceChildren(
      h('div.b-head', {}, h('h2', {}, def.title), h('span.b-turn', {}, turnText)),
      enemyRow,
      log,
      playerRow,
      controls,
    );
  }

  draw();
}
