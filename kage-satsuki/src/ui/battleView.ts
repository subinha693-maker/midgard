// 전투 화면. 계산은 engine/battle.ts, 여기는 그리기와 입력만.

import { findCharacter } from '../data/characters';
import { sfx } from './audio';
import { cutIn, invert, shake } from './fx';
import {
  act,
  availableActions,
  battleEffects,
  blackFlashWindow,
  canPowerSlash,
  createBattle,
  TUNING,
  unlocked,
  VOWS,
  type Action,
  type BattleDef,
  type BattleState,
  type VowId,
} from '../engine/battle';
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

/** 흑섬 바: 한 번 왕복하는 데 걸리는 시간 */
const SWEEP_MS = 1300;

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
  const panel = h('div.panel.battle', { onclick: (e: Event) => e.stopPropagation() });
  host.append(panel);
  if (def.noVow) start();
  else chooseVow();

  function chooseVow() {
    const opt = (vow: VowId | undefined, label: string, desc: string) =>
      h(
        'button.vow' + (vow && vow === def.recommendVow ? '.recommend' : ''),
        { onclick: () => start(vow) },
        h('b', {}, label + (vow && vow === def.recommendVow ? '  · 추천' : '')),
        h('small', {}, desc),
      );
    panel.replaceChildren(
      h('div.b-head', {}, h('h2', {}, def.title), h('span.b-turn', {}, '속박')),
      h('p.muted', {}, `상대: ${def.enemy.name} · ${RESIST_LABEL[def.enemy.stealthResistance]}`),
      h('p', {}, '싸우기 전에 스스로에게 제약을 걸 수 있다. 무언가를 포기하면, 힘을 얻는다.'),
      h(
        'div.vows',
        {},
        opt(undefined, '속박 없음', '평소대로 싸운다'),
        VOWS.filter((v) => !def.disabledActions?.includes(v.id === 'no_stealth' ? 'stealth' : 'defend')).map((v) => opt(v.id, v.label, v.desc)),
      ),
    );
  }

  function start(vow?: VowId) {
    const b: BattleState = createBattle(def, Math.random, gs, vow);
    let picking: 'slash' | 'art' | null = null;
    let power = false;
    let timingPart: string | null = null;
    let raf = 0;

    const doAct = (a: Action) => {
      picking = null;
      timingPart = null;
      cancelAnimationFrame(raf);
      const before = { hp: b.playerHp, bf: b.blackFlashes, art: b.artSuccess, log: b.log.length };
      act(b, a, gs);
      draw();
      // 연출: 흑섬·예술적 일격 → 섬광+컷인, 영역전개 → 색 반전, 맞으면 흔들림
      const fresh = b.log.slice(before.log).join('\n');
      if (b.blackFlashes > before.bf) {
        sfx('blackflash');
        void cutIn('흑섬');
      } else if (b.artSuccess > before.art) {
        sfx('art');
        void cutIn('예술적 일격');
      } else if (a.type === 'slash') sfx('slash');
      if (fresh.includes('영역전개')) {
        sfx('domain');
        invert();
      }
      if (b.playerHp < before.hp) {
        sfx('hit');
        shake(panel);
      }
    };

    function timingBar(part: string) {
      const w = blackFlashWindow(b);
      const marker = h('div.bf-marker');
      const bar = h(
        'div.bf-bar',
        {},
        h('div.bf-window', { style: `left:${(w.center - w.width / 2) * 100}%;width:${w.width * 100}%` }),
        marker,
      );
      let pos = 0;
      const t0 = performance.now();
      const tick = (t: number) => {
        const phase = ((t - t0) % SWEEP_MS) / SWEEP_MS;
        pos = phase < 0.5 ? phase * 2 : 2 - phase * 2;
        marker.style.left = `${pos * 100}%`;
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return h(
        'div',
        {},
        h('p.b-prompt', {}, `「${part}」 — 검은 칸에서 멈추면 흑섬${b.zone > 0 ? ' (존: 칸이 넓다)' : ''}`),
        bar,
        h(
          'div.b-actions',
          {},
          h('button.primary', { onclick: () => doAct({ type: 'slash', part, timing: pos, power }) }, '벤다!'),
          h('button.ghost', { onclick: () => { timingPart = null; cancelAnimationFrame(raf); draw(); } }, '취소'),
        ),
      );
    }

    function draw() {
      const e = def.enemy;
      const survive = def.mode === 'survive';
      const turnText = survive ? `버티기 ${Math.min(b.turn, def.turns ?? 6)} / ${def.turns ?? 6}` : `${b.turn}턴`;
      const domainSoon = e.domain && b.turn % e.domain.every === 0;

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
          e.domain ? h('div.b-sub' + (domainSoon ? '.warn' : ''), {}, domainSoon ? `이번 턴 영역전개 「${e.domain.name}」!` : `영역전개: ${e.domain.every}턴마다`) : null,
        ),
      );

      const chips = [
        b.vow ? h('span.chip', {}, `속박 · ${VOWS.find((v) => v.id === b.vow)?.label}`) : null,
        b.stealth ? h('span.chip.on', {}, '기척 없음 · 다음 공격 기습') : null,
        b.stealthCd > 0 && !b.stealth ? h('span.chip', {}, `은기척골 ${b.stealthCd}턴 뒤`) : null,
        b.defending ? h('span.chip', {}, '방어') : null,
        b.zone > 0 ? h('span.chip.on', {}, `존 ${b.zone}턴`) : null,
        b.revealed ? h('span.chip', {}, '술식 공개') : null,
        b.blackFlashes ? h('span.chip.on', {}, `흑섬 ${b.blackFlashes}`) : null,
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
          meter(b.ce, b.ceMax, 'ce'),
          h('div.b-sub', {}, `주력 ${b.ce} / ${b.ceMax}`),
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
      } else if (timingPart) {
        controls = timingBar(timingPart);
      } else if (picking) {
        const mode = picking;
        const showPower = mode === 'slash' && unlocked(b.stats, 'powerSlash');
        controls = h(
          'div',
          {},
          h('p.b-prompt', {}, mode === 'art' ? '어디에 선을 그을까?' : '어디를 벨까?'),
          showPower
            ? h(
                'label.power-toggle' + (canPowerSlash(b) ? '' : '.off'),
                {},
                h('input', {
                  type: 'checkbox',
                  checked: power && canPowerSlash(b),
                  disabled: !canPowerSlash(b),
                  onchange: (ev: Event) => (power = (ev.target as HTMLInputElement).checked),
                }),
                ` 주력 강화 베기 (주력 ${TUNING.ce.powerSlash}, 피해 1.5배)`,
              )
            : null,
          h(
            'div.b-actions',
            {},
            e.parts.map((part) =>
              h('button' + (b.weakKnown && part === b.weakPart ? '.weak' : ''), {
                onclick: () => {
                  if (mode === 'art') doAct({ type: 'art', part });
                  else {
                    timingPart = part;
                    draw();
                  }
                },
              }, part),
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
              'button' + (a.action === 'art' && a.enabled ? '.primary' : '') + (a.action === 'extra' || a.action === 'support' ? '.extra' : ''),
              {
                disabled: !a.enabled,
                onclick: () => {
                  if (a.action === 'slash' || a.action === 'art') {
                    picking = a.action;
                    draw();
                  } else if (a.action === 'extra') doAct({ type: 'extra', index: a.index! });
                  else if (a.action === 'support') doAct({ type: 'support', ally: a.ally! });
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
}
