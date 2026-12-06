// 화면 연출: 알림 토스트, 흰 섬광, 컷인, 흔들림, 색 반전, 챕터 타이틀 카드.
// 움직임 줄이기 설정이면 짧고 조용하게.

import { CHAR_LABELS, findCharacter } from '../data/characters';
import { CHAR_IDS, type CharId, type Effect } from '../engine/types';
import { h } from './dom';
import { STAT_LABELS } from './trainingView';

const root = () => document.getElementById('app') ?? document.body;
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const FLAG_LABELS: Record<string, string> = {
  if_black: 'IF-흑',
  if_junpei: 'IF-준페이',
  if_vault: 'IF-보관실',
  if_brothers: 'IF-형제',
  if_nanami: 'IF-나나미',
};

let toastBox: HTMLElement | null = null;

/** 오른쪽 위 작은 알림 (1.5초) */
export function toast(text: string, color?: string) {
  if (!toastBox || !toastBox.isConnected) {
    toastBox = h('div.toasts', { 'aria-live': 'polite' });
    root().append(toastBox);
  }
  const t = h('div.toast', { style: color ? `--c:${color}` : '' }, text);
  toastBox.append(t);
  window.setTimeout(() => t.classList.add('out'), 1500);
  window.setTimeout(() => t.remove(), 1900);
}

/** 효과 하나를 알림 여러 개로 */
export function effectToasts(e: Effect) {
  for (const [c, d] of Object.entries(e.affection ?? {})) {
    if (!d || !CHAR_IDS.includes(c as CharId)) continue;
    const name = CHAR_LABELS[c as CharId];
    toast(`${name} ♥${d > 0 ? '+' : ''}${d}`, findCharacter(name)?.color);
  }
  if (e.alignment) toast(e.alignment > 0 ? `고전 ▲${e.alignment}` : `가문 ▲${-e.alignment}`, e.alignment > 0 ? '#7cc6e0' : '#c05c5c');
  if (e.aesthetic) toast(`미학 ${e.aesthetic > 0 ? '+' : ''}${e.aesthetic}`, '#ecd396');
  for (const [f, on] of Object.entries(e.flag ?? {})) if (on) toast(`${FLAG_LABELS[f] ?? f} 해금`, '#c99acd');
  for (const [k, d] of Object.entries(e.stats ?? {})) if (d) toast(`${STAT_LABELS[k as keyof typeof STAT_LABELS]} ${d > 0 ? '+' : ''}${d}`, '#9fc7a8');
  if (e.set?.affiliation) toast(e.set.affiliation === 'clan' ? '소속: 카게 가문' : '소속: 고전', '#ecd396');
  if (e.set?.clanFate) toast({ dissolved: '카게 가문 해체', severed: '가문과 결별', returned: '가문으로 복귀' }[e.set.clanFate], '#ecd396');
}

/** 흰 섬광 */
export function flash() {
  const f = h('div.fx-flash');
  root().append(f);
  window.setTimeout(() => f.remove(), reduced() ? 150 : 450);
}

/** 컷인: 사츠키 초상 + 붓 획 같은 가로선 */
export function cutIn(label: string, ms = 1100): Promise<void> {
  flash();
  const img = h('img', { src: 'portraits/satsuki.jpg', alt: '', onerror: (e: Event) => (e.target as HTMLElement).remove() });
  const c = h(
    'div.fx-cutin' + (reduced() ? '.still' : ''),
    {},
    h('div.cutin-band', {}, img, h('span.cutin-label', {}, label)),
    h('div.cutin-stroke'),
  );
  root().append(c);
  return new Promise((done) =>
    window.setTimeout(() => {
      c.remove();
      done();
    }, reduced() ? 600 : ms),
  );
}

/** 피격 흔들림 */
export function shake(el: HTMLElement) {
  if (reduced()) return;
  el.classList.remove('fx-shake');
  void el.offsetWidth;
  el.classList.add('fx-shake');
  window.setTimeout(() => el.classList.remove('fx-shake'), 400);
}

/** 영역전개: 화면 색 반전 */
export function invert() {
  const el = root();
  el.classList.add('fx-invert');
  window.setTimeout(() => el.classList.remove('fx-invert'), reduced() ? 250 : 700);
}

/** 챕터 타이틀 카드 (1.5초) */
export function chapterCard(chapter: number, title: string) {
  const c = h('div.fx-chapter', {}, h('small', {}, `제 ${chapter} 장`), h('b', {}, title));
  root().append(c);
  window.setTimeout(() => c.classList.add('out'), 1200);
  window.setTimeout(() => c.remove(), 1600);
}
