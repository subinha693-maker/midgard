// 변수 요약 (챕터 결산 화면, 메뉴의 '상태'에서 같이 쓴다)

import { CHAR_LABELS } from '../data/characters';
import { RANGES, topRouteChar } from '../engine/state';
import { CHAR_IDS, FLAG_IDS, type GameState } from '../engine/types';
import { h } from './dom';
import { trainingStatus } from './trainingView';

const FLAG_LABELS: Record<string, string> = {
  if_black: 'IF-흑',
  if_junpei: 'IF-준페이',
  if_vault: 'IF-보관실',
  if_brothers: 'IF-형제',
  if_nanami: 'IF-나나미',
};

function bar(value: number, min: number, max: number, cls = '') {
  const pct = ((value - min) / (max - min)) * 100;
  return h('div.bar' + (cls ? '.' + cls : ''), {}, h('div.bar-fill', { style: `width:${pct}%` }));
}

export function statusView(s: GameState): HTMLElement {
  const top = topRouteChar(s);
  const aff = CHAR_IDS.map((c) =>
    h(
      'div.stat-row',
      {},
      h('span.stat-label', {}, CHAR_LABELS[c] + (c === top ? ' ★' : '')),
      bar(s.affection[c], ...RANGES.affection),
      h('span.stat-val', {}, String(s.affection[c])),
    ),
  );
  const alignLabel = s.alignment < 0 ? `가문 ${-s.alignment}` : s.alignment > 0 ? `고전 ${s.alignment}` : '중립 0';
  const battles = Object.entries(s.battles);
  const choices = Object.entries(s.choices);
  return h(
    'div.status',
    {},
    h('h3', {}, '육성'),
    trainingStatus(s),
    h('h3', {}, '호감도'),
    aff,
    h('h3', {}, '성향 (가문 ← → 고전)'),
    h(
      'div.stat-row',
      {},
      h('span.stat-label', {}, '성향'),
      bar(s.alignment, ...RANGES.alignment, 'align'),
      h('span.stat-val', {}, alignLabel),
    ),
    h(
      'div.stat-row',
      {},
      h('span.stat-label', {}, '미학'),
      bar(s.aesthetic, ...RANGES.aesthetic, 'aes'),
      h('span.stat-val', {}, `${s.aesthetic} / 10`),
    ),
    h('h3', {}, 'IF 세계선'),
    h(
      'div.chips',
      {},
      FLAG_IDS.map((f) => h('span.chip' + (s.flags[f] ? '.on' : ''), {}, FLAG_LABELS[f] ?? f)),
    ),
    h('h3', {}, '전투 기록'),
    battles.length
      ? h('ul.kv', {}, battles.map(([k, v]) => h('li', {}, h('b', {}, k), ' ', v)))
      : h('p.muted', {}, '없음'),
    h('h3', {}, '중요한 선택'),
    choices.length
      ? h('ul.kv', {}, choices.map(([k, v]) => h('li', {}, h('b', {}, k), ' ', v)))
      : h('p.muted', {}, '없음'),
    s.route2 || s.affiliation || s.clanFate
      ? h(
          'p.muted',
          {},
          [s.route2 && `2차 루트 ${s.route2}`, s.affiliation && `소속 ${s.affiliation}`, s.clanFate && `가문 결말 ${s.clanFate}`]
            .filter(Boolean)
            .join(' · '),
        )
      : null,
  );
}
