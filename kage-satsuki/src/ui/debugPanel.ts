// 디버그 메뉴: 모든 변수를 직접 고치고 원하는 씬으로 이동 (분기 테스트용)

import { BATTLES } from '../data/battles';
import { ENDING_EVAL_SCENE, evaluateEnding, GRADE_LABEL } from '../data/index';
import { TRAINING } from '../data/training';
import { STAT_LABELS } from './trainingView';
import { CHAR_LABELS } from '../data/characters';
import { clampState, cloneState, createInitialState, RANGES } from '../engine/state';
import { validateScenes } from '../engine/runner';
import {
  BATTLE_RESULTS,
  CHAR_IDS,
  FLAG_IDS,
  STAT_IDS,
  type BattleResult,
  type GameState,
  type Scene,
} from '../engine/types';
import { h } from './dom';

export interface DebugResult {
  state: GameState;
  /** 지정하면 그 씬 처음으로 이동 */
  jumpTo?: string;
}

export function openDebugPanel(
  host: HTMLElement,
  scenes: Scene[],
  current: GameState,
  currentScene: string | undefined,
  onDone: (r: DebugResult | null) => void,
) {
  let draft = cloneState(current);

  const overlay = h('div.overlay');
  const panel = h('div.panel.debug');
  overlay.append(panel);
  host.append(overlay);

  const close = (r: DebugResult | null) => {
    overlay.remove();
    onDone(r);
  };

  const num = (value: number, min: number, max: number, set: (v: number) => void) =>
    h('input', {
      type: 'number',
      min,
      max,
      value,
      oninput: (e: Event) => set(Number((e.target as HTMLInputElement).value)),
    });

  const select = (opts: string[], value: string | undefined, set: (v: string | undefined) => void) => {
    const el = h('select', { onchange: () => set(el.value || undefined) }, h('option', { value: '' }, '(없음)'));
    for (const o of opts) el.append(h('option', { value: o, selected: o === value }, o));
    return el;
  };

  const sceneSelect = h('select.wide');
  for (const s of scenes) {
    sceneSelect.append(
      h('option', { value: s.id, selected: s.id === currentScene }, `[${s.chapter}] ${s.id} — ${s.title}`),
    );
  }
  const sceneFree = h('input.wide', { type: 'text', placeholder: '직접 입력 (없는 id면 준비 중 씬)' });

  function render() {
    panel.replaceChildren();

    // 수치
    const affRows = CHAR_IDS.map((c) =>
      h('label.dbg-field', {}, h('span', {}, CHAR_LABELS[c]), num(draft.affection[c], ...RANGES.affection, (v) => (draft.affection[c] = v))),
    );

    // 플래그
    const flagRows = FLAG_IDS.map((f) =>
      h(
        'label.dbg-check',
        {},
        h('input', { type: 'checkbox', checked: draft.flags[f], onchange: (e: Event) => (draft.flags[f] = (e.target as HTMLInputElement).checked) }),
        f,
      ),
    );

    // 전투 기록
    const battleRows = Object.entries(draft.battles).map(([k, v]) =>
      h(
        'div.dbg-kv',
        {},
        h('code', {}, k),
        select(BATTLE_RESULTS, v, (nv) => {
          if (nv) draft.battles[k] = nv as BattleResult;
          else delete draft.battles[k];
        }),
        h('button.small', { onclick: () => { delete draft.battles[k]; render(); } }, '삭제'),
      ),
    );
    const newBattleKey = h('input', { type: 'text', placeholder: 'battleId (예: ch6)' });
    const newBattleVal = select(BATTLE_RESULTS, 'win', () => {});

    // 선택 기록
    const choiceRows = Object.entries(draft.choices).map(([k, v]) =>
      h(
        'div.dbg-kv',
        {},
        h('code', {}, k),
        h('input', { type: 'text', value: v, oninput: (e: Event) => (draft.choices[k] = (e.target as HTMLInputElement).value) }),
        h('button.small', { onclick: () => { delete draft.choices[k]; render(); } }, '삭제'),
      ),
    );
    const newChoiceKey = h('input', { type: 'text', placeholder: '키 (예: report)' });
    const newChoiceVal = h('input', { type: 'text', placeholder: '값 (예: hide)' });

    const issues = validateScenes(scenes, BATTLES.map((b) => b.id), TRAINING.periods.map((p) => p.id));
    const statRows = STAT_IDS.map((k) =>
      h('label.dbg-field', {}, h('span', {}, STAT_LABELS[k]), num(draft.stats[k], ...RANGES.stat, (v) => (draft.stats[k] = v))),
    );

    panel.append(
      h('h2', {}, '디버그 메뉴'),
      h('h3', {}, '호감도 (0~100)'),
      h('div.dbg-grid', {}, affRows),
      h('h3', {}, '성향 · 미학'),
      h(
        'div.dbg-grid',
        {},
        h('label.dbg-field', {}, h('span', {}, '성향 (−50 가문 ~ +50 고전)'), num(draft.alignment, ...RANGES.alignment, (v) => (draft.alignment = v))),
        h('label.dbg-field', {}, h('span', {}, '미학 (0~10)'), num(draft.aesthetic, ...RANGES.aesthetic, (v) => (draft.aesthetic = v))),
      ),
      h('h3', {}, '육성 스탯 (0~999) · 상태'),
      h(
        'div.dbg-grid',
        {},
        statRows,
        h('label.dbg-field', {}, h('span', {}, '피로'), num(draft.fatigue, ...RANGES.fatigue, (v) => (draft.fatigue = v))),
        h('label.dbg-field', {}, h('span', {}, '스트레스'), num(draft.stress, ...RANGES.stress, (v) => (draft.stress = v))),
        h('label.dbg-field', {}, h('span', {}, '용돈'), num(draft.money, ...RANGES.money, (v) => (draft.money = v))),
        h('label.dbg-field', {}, h('span', {}, '초상화'), num(draft.paintings, 0, 99, (v) => (draft.paintings = v))),
      ),
      h('h3', {}, 'IF 플래그'),
      h('div.dbg-grid', {}, flagRows),
      h('h3', {}, '루트 · 소속 · 가문 결말'),
      h(
        'div.dbg-grid',
        {},
        h('label.dbg-field', {}, h('span', {}, 'route2'), select(['A', 'B'], draft.route2, (v) => (draft.route2 = v as GameState['route2']))),
        h('label.dbg-field', {}, h('span', {}, 'affiliation'), select(['school', 'clan'], draft.affiliation, (v) => (draft.affiliation = v as GameState['affiliation']))),
        h('label.dbg-field', {}, h('span', {}, 'clanFate'), select(['dissolved', 'severed', 'returned'], draft.clanFate, (v) => (draft.clanFate = v as GameState['clanFate']))),
      ),
      h('h3', {}, '전투 기록 (battles)'),
      ...battleRows,
      h(
        'div.dbg-kv',
        {},
        newBattleKey,
        newBattleVal,
        h('button.small', {
          onclick: () => {
            const k = newBattleKey.value.trim();
            if (k) {
              draft.battles[k] = (newBattleVal.value || 'win') as BattleResult;
              render();
            }
          },
        }, '추가'),
      ),
      h('h3', {}, '선택 기록 (choices)'),
      ...choiceRows,
      h(
        'div.dbg-kv',
        {},
        newChoiceKey,
        newChoiceVal,
        h('button.small', {
          onclick: () => {
            const k = newChoiceKey.value.trim();
            if (k) {
              draft.choices[k] = newChoiceVal.value;
              render();
            }
          },
        }, '추가'),
      ),
      h('h3', {}, '엔딩 판정'),
      endingPreview(),
      h('h3', {}, '씬 이동'),
      sceneSelect,
      sceneFree,
      issues.length
        ? h(
            'details.dbg-issues',
            {},
            h('summary', {}, `데이터 점검: 문제 ${issues.length}건`),
            h('ul', {}, issues.map((i) => h('li.' + i.level, {}, `[${i.scene}] ${i.message}`))),
          )
        : h('p.muted', {}, '데이터 점검: 문제 없음'),
      h(
        'div.btn-row',
        {},
        h('button', { onclick: () => close({ state: clampState(draft) }) }, '적용'),
        h('button.primary', {
          onclick: () => close({ state: clampState(draft), jumpTo: sceneFree.value.trim() || sceneSelect.value }),
        }, '적용 후 씬 처음으로'),
        h('button', { onclick: () => close({ state: clampState(draft), jumpTo: ENDING_EVAL_SCENE }) }, '적용 후 엔딩 판정으로'),
        h('button', { onclick: () => { draft = createInitialState(); render(); } }, '변수 초기화'),
        h('button', { onclick: () => close(null) }, '닫기'),
      ),
    );
  }

  /** 지금 고친 변수로 판정하면 어느 엔딩인지 (상태는 바뀌지 않음) */
  function endingPreview() {
    const out = h('p.muted', {}, '변수를 고친 뒤 눌러 보세요.');
    const btn = h('button.small', {
      onclick: () => {
        try {
          const e = evaluateEnding(clampState(cloneState(draft)));
          out.textContent = `→ ${GRADE_LABEL[e.grade]} 「${e.title}」 (${e.id})`;
        } catch (err) {
          out.textContent = `판정 실패: ${(err as Error).message}`;
        }
      },
    }, '이 변수로 판정');
    return h('div.btn-row', {}, btn, out);
  }

  render();
}
