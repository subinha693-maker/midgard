// 육성 화면: 한 칸씩 스케줄을 고르고 결과·만남·가게·주간 결산을 보여 준다.
// 계산은 engine/training.ts, 내용은 data/training.ts.

import { findCharacter } from '../data/characters';
import { SPAR_PARTNERS, TRAINING, TRAINING_EVENTS } from '../data/training';
import { statGrade } from '../engine/state';
import {
  availableChars,
  buy,
  canGift,
  endWeek,
  findItem,
  findPeriod,
  findPerson,
  forcedRestPlan,
  giveGift,
  invitable,
  notebookKeys,
  noteText,
  runSlot,
  slotOptions,
  SLOTS,
  takeMilestone,
  talk,
  topicChoices,
  type Line,
  type ScheduleOption,
  type SlotPlan,
  type SlotResult,
} from '../engine/training';
import { STAT_IDS, type CharId, type GameState, type StatId } from '../engine/types';
import { h } from './dom';

export const STAT_LABELS: Record<StatId, string> = {
  technique: '술식',
  energy: '주력량',
  barrier: '결계술',
  stamina: '체력',
  strength: '근력',
};

const D = TRAINING;
const rng = Math.random;

function portrait(name: string) {
  const ch = findCharacter(name);
  const box = h('div.t-face', { style: `background:linear-gradient(180deg, ${(ch?.color ?? '#6b4a3a')}99, #1c120ee6)` }, name);
  if (ch?.image) {
    const img = h('img', { src: ch.image, alt: '' });
    img.onload = () => box.replaceChildren(img);
  }
  return box;
}

/** 육성 상단 요약: 스탯·피로·스트레스·돈 */
export function trainingStatus(s: GameState): HTMLElement {
  const gauge = (label: string, v: number, cls: string) =>
    h('div.t-gauge', {}, h('span', {}, label), h('div.meter.' + cls, {}, h('div.meter-fill', { style: `width:${v}%` })), h('b', {}, String(v)));
  return h(
    'div.t-status',
    {},
    h(
      'div.t-stats',
      {},
      STAT_IDS.map((k) => h('div.t-stat', {}, h('span', {}, STAT_LABELS[k]), h('b.grade', {}, statGrade(s.stats[k])), h('small', {}, String(s.stats[k])))),
    ),
    h(
      'div.t-gauges',
      {},
      gauge('피로', s.fatigue, 'fatigue' + (s.fatigue >= 70 ? '.warn' : '')),
      gauge('스트레스', s.stress, 'stress' + (s.stress >= 70 ? '.warn' : '')),
      h('div.t-money', {}, `용돈 ${s.money.toLocaleString()}엔 · 초상화 ${s.paintings}장`),
    ),
  );
}

export function mountTraining(host: HTMLElement, periodId: string, s: GameState, onDone: () => void) {
  const period = findPeriod(D, periodId);
  const panel = h('div.panel.training', { onclick: (e: Event) => e.stopPropagation() });
  host.append(panel);
  if (!period) {
    panel.replaceChildren(h('h2', {}, '육성'), h('p.muted', {}, `육성 기간 데이터가 없습니다: ${periodId}`), h('button.primary', { onclick: finish }, '계속'));
    return;
  }
  if (!s.training || s.training.period !== periodId) s.training = { period: periodId, weekIndex: 0, slot: 0 };
  const prog = s.training;
  /** null·배열이 섞여도 되는 replaceChildren */
  const fill = (...children: (Node | string | null | (Node | null)[])[]) =>
    panel.replaceChildren(...(children.flat().filter((c) => c != null) as (Node | string)[]));

  function finish() {
    panel.remove();
    onDone();
  }

  const head = (sub: string) =>
    h(
      'div.b-head',
      {},
      h('h2', {}, `육성 · ${period.title}`),
      h('span.b-turn', {}, `${prog.weekIndex + 1} / ${period.weeks}주차 · ${sub}`),
    );

  // ── 대사 몇 줄 보여 주기 (단계 이벤트·결산 이벤트) ──
  function playLines(title: string, lines: Line[], then: () => void) {
    let i = 0;
    const step = () => {
      if (i >= lines.length) return then();
      const l = lines[i++];
      const ch = l.speaker ? findCharacter(l.speaker) : undefined;
      fill(
        head(title),
        h(
          'div.t-line' + (l.inner ? '.inner' : ''),
          {},
          ch ? portrait(l.speaker) : null,
          h('div', {}, l.speaker ? h('b', { style: `color:${ch?.color ?? 'var(--gold)'}` }, l.speaker) : null, h('p', {}, l.inner ? `(${l.text})` : l.text)),
        ),
        h('div.btn-row', {}, h('button.primary', { onclick: step }, i >= lines.length ? '확인' : '다음 ▼')),
      );
    };
    step();
  }

  // ── 칸 고르기 ──
  function planSlot() {
    if (prog.slot >= SLOTS.length) return weekEnd();
    const slot = SLOTS[prog.slot];
    if (prog.slot === 0 && s.forcedRest) {
      s.forcedRest = false;
      return playLines(slot.label, TRAINING_EVENTS.forcedRest, () => execute(forcedRestPlan(D)));
    }
    const groups = slotOptions(D, period!, prog.slot, s);
    let kind = groups[0]?.kind;
    const draw = () => {
      const g = groups.find((x) => x.kind === kind)!;
      fill(
        head(slot.label),
        trainingStatus(s),
        h('div.t-tabs', {}, groups.map((x) => h('button' + (x.kind === kind ? '.on' : ''), { onclick: () => { kind = x.kind; draw(); } }, x.label))),
        h('p.muted', {}, g.desc),
        h(
          'div.t-opts',
          {},
          g.options.map((o) =>
            h('button.t-opt', { onclick: () => choosePartner(o) }, h('b', {}, o.label), o.desc ? h('small', {}, o.desc) : null, gainText(o)),
          ),
        ),
      );
    };
    const choosePartner = (o: ScheduleOption) => {
      const base: SlotPlan = { kind: kind!, option: o.id };
      const avail = availableChars(D, period!, s);
      const inv = kind === 'outing' && prog.slot === 3 ? invitable(D, period!, s) : [];
      if (!o.partner && inv.length === 0) return execute(base);
      const choices: { label: string; plan: SlotPlan }[] = [];
      if (o.partner === 'mission') {
        choices.push({ label: '혼자 간다', plan: base });
        for (const c of avail) choices.push({ label: `${findPerson(D, c)!.name}와(과) 동행`, plan: { ...base, partner: c } });
      } else if (o.partner === 'spar') {
        for (const p of SPAR_PARTNERS) {
          if (p === 'maki' && !avail.includes('maki')) continue;
          choices.push({ label: p === 'maki' ? '마키' : p, plan: { ...base, partner: p } });
        }
      } else {
        choices.push({ label: '혼자 간다', plan: base });
        for (const c of inv) choices.push({ label: `${findPerson(D, c)!.name}에게 약속을 잡는다 (호감도 +3)`, plan: { ...base, invite: c } });
      }
      fill(
        head(slot.label),
        h('p', {}, o.partner === 'spar' ? '대련 상대는?' : o.partner === 'mission' ? '동행할 사람은? (동행하면 성공률이 오르고, 끝나고 이야기할 수 있다)' : '누군가 불러낼까?'),
        h('div.t-opts', {}, choices.map((c) => h('button.t-opt', { onclick: () => execute(c.plan) }, c.label))),
        h('div.btn-row', {}, h('button.ghost', { onclick: draw }, '돌아가기')),
      );
    };
    draw();
  }

  function gainText(o: ScheduleOption) {
    const parts = Object.entries(o.gains ?? {})
      .filter(([, v]) => v)
      .map(([k, v]) => `${STAT_LABELS[k as StatId]}+${v}`);
    if (o.fatigue) parts.push(`피로${o.fatigue > 0 ? '+' : ''}${o.fatigue}`);
    if (o.stress) parts.push(`스트레스${o.stress > 0 ? '+' : ''}${o.stress}`);
    if (o.mission) parts.push(`보수 ${o.mission.reward.toLocaleString()}엔`);
    return parts.length ? h('span.t-gain', {}, parts.join(' · ')) : null;
  }

  // ── 실행과 결과 ──
  function execute(plan: SlotPlan) {
    const before = { fatigue: s.fatigue, stress: s.stress, money: s.money };
    const r = runSlot(D, period!, s, plan, rng);
    prog.slot++; // 이어하기 때 같은 칸을 두 번 돌리지 않도록 바로 넘긴다
    const label = SLOTS[prog.slot - 1].label;
    const delta = (n: number, unit = '') => `${n > 0 ? '+' : ''}${n}${unit}`;
    const changes = [
      ...Object.entries(r.gains).map(([k, v]) => `${STAT_LABELS[k as StatId]} ${delta(v!)}`),
      s.fatigue !== before.fatigue ? `피로 ${delta(s.fatigue - before.fatigue)}` : '',
      s.stress !== before.stress ? `스트레스 ${delta(s.stress - before.stress)}` : '',
      s.money !== before.money ? `용돈 ${delta(s.money - before.money, '엔')}` : '',
    ].filter(Boolean);
    fill(
      head(label),
      h('h3', {}, describe(plan)),
      r.lines.map((l) => h('p', {}, l)),
      h('div.chips', {}, changes.map((c) => h('span.chip.on', {}, c))),
      trainingStatus(s),
      h('div.btn-row', {}, h('button.primary', { onclick: () => afterSlot(r) }, '다음')),
    );
  }

  function describe(plan: SlotPlan) {
    const sc = D.schedules.find((x) => x.kind === plan.kind)!;
    const o = sc.options.find((x) => x.id === plan.option)!;
    return `${sc.label} · ${o.label}`;
  }

  function afterSlot(r: SlotResult) {
    const next = () => (r.met ? encounter(r.met, !!r.invited, planSlot) : planSlot());
    if (r.shop) shop(r.shop, next);
    else next();
  }

  // ── 가게 ──
  function shop(shopId: string, then: () => void) {
    const sh = D.shops.find((x) => x.id === shopId)!;
    let msg = '';
    const draw = () => {
      fill(
        head(sh.label),
        h('p.muted', {}, `용돈 ${s.money.toLocaleString()}엔 · 산 물건은 만난 사람에게 선물할 수 있다.`),
        msg ? h('p.t-msg', {}, msg) : null,
        h(
          'div.t-opts',
          {},
          sh.items.map((id) => {
            const it = findItem(D, id)!;
            const have = s.inventory[id] ?? 0;
            return h(
              'button.t-opt' + (it.ugly ? '.ugly' : ''),
              {
                disabled: s.money < it.price,
                onclick: () => {
                  if (it.ugly) return hesitate(it.label, () => { buy(D, s, id); msg = `${it.label}을(를) 샀다. …샀다.`; draw(); }, draw);
                  buy(D, s, id);
                  msg = `${it.label}을(를) 샀다.`;
                  draw();
                },
              },
              h('b', {}, it.label),
              h('small', {}, `${it.price.toLocaleString()}엔${have ? ` · ${have}개 있음` : ''}`),
            );
          }),
        ),
        h('div.btn-row', {}, h('button.primary', { onclick: then }, '가게를 나선다')),
      );
    };
    const hesitate = (label: string, yes: () => void, no: () => void) => {
      fill(
        head(sh.label),
        h('div.t-line.inner', {}, portrait('사츠키'), h('p', {}, `(${label}… 이건 추해. 선이 하나도 안 맞아. 정말 살 거야?)`)), // TODO 대사 검수
        h('div.btn-row', {}, h('button', { onclick: no }, '그만둔다'), h('button.primary', { onclick: yes }, '그래도 산다')),
      );
    };
    draw();
  }

  // ── 만남: 대화·선물 ──
  function encounter(who: CharId, invited: boolean, then: () => void) {
    const p = findPerson(D, who)!;
    let talked = false;
    let gifted = false;
    let said: Line | null = null;
    let info = '';
    const draw = () => {
      const lines = said ? [said] : [{ speaker: '', text: invited ? `${p.name}와(과) 약속한 장소에서 만났다.` : `${p.name}을(를) 만났다.` }];
      const giftable = canGift(s, who) && !gifted;
      fill(
        head(`${p.name} · 호감도 ${s.affection[who]}`),
        h(
          'div.t-line',
          {},
          portrait(p.name),
          h('div', {}, lines.map((l) => h('div', {}, l.speaker ? h('b', { style: `color:${findCharacter(l.speaker)?.color ?? 'var(--gold)'}` }, l.speaker) : null, h('p', {}, l.text)))),
        ),
        info ? h('p.t-msg', {}, info) : null,
        h(
          'div.btn-row',
          {},
          h('button', { disabled: talked, onclick: chooseTopic }, talked ? '대화함' : '대화한다'),
          h('button', { disabled: !giftable, onclick: chooseGift }, gifted ? '선물함' : canGift(s, who) ? '선물한다' : '이번 주엔 선물함'),
          h('button.primary', { onclick: leave }, '헤어진다'),
        ),
      );
    };
    const chooseTopic = () => {
      const topics = topicChoices(D, who, rng);
      const known = s.notebook[who] ?? [];
      fill(
        head(`${p.name} · 무슨 이야기를 할까`),
        h(
          'div.t-opts',
          {},
          topics.map((t) =>
            h(
              'button.t-opt',
              {
                onclick: () => {
                  const r = talk(D, s, who, t.id, rng);
                  talked = true;
                  said = { speaker: p.name, text: r.line };
                  info = `호감도 ${r.delta > 0 ? '+' : ''}${r.delta}` + (r.learned.length ? ` · 수첩: ${r.learned.map((k) => noteText(D, k)).join(', ')}` : '');
                  draw();
                },
              },
              h('b', {}, t.label),
              known.includes(`like:${t.id}`) ? h('small', {}, '♥ 좋아하는 화제') : known.includes(`dislike:${t.id}`) ? h('small', {}, '✕ 싫어하는 화제') : null,
            ),
          ),
        ),
        h('div.btn-row', {}, h('button.ghost', { onclick: draw }, '돌아가기')),
      );
    };
    const chooseGift = () => {
      const known = s.notebook[who] ?? [];
      const items = Object.entries(s.inventory).filter(([, n]) => n > 0);
      fill(
        head(`${p.name} · 무엇을 줄까`),
        items.length || s.paintings ? null : h('p.muted', {}, '줄 물건이 없다. 외출해서 사거나, 휴식에서 그림을 그리자.'),
        h(
          'div.t-opts',
          {},
          s.paintings
            ? h('button.t-opt', { onclick: () => doGift('painting') }, h('b', {}, `초상화 (${s.paintings}장)`), h('small', {}, '미학이 높을수록 기뻐한다'))
            : null,
          items.map(([id, n]) =>
            h(
              'button.t-opt',
              { onclick: () => doGift(id) },
              h('b', {}, `${findItem(D, id)?.label ?? id} ×${n}`),
              known.includes(`gift:${id}`) ? h('small', {}, '♥ 좋아할 것 같다') : known.includes(`nogift:${id}`) ? h('small', {}, '✕ 별로인 것 같다') : null,
            ),
          ),
        ),
        h('div.btn-row', {}, h('button.ghost', { onclick: draw }, '돌아가기')),
      );
    };
    const doGift = (item: string) => {
      const r = giveGift(D, s, who, item);
      if (!r) return draw();
      gifted = true;
      said = { speaker: p.name, text: r.line };
      info = `호감도 ${r.delta > 0 ? '+' : ''}${r.delta}` + (r.learned.length ? ` · 수첩: ${r.learned.map((k) => noteText(D, k)).join(', ')}` : '');
      draw();
    };
    const leave = () => {
      const m = takeMilestone(D, s, who);
      if (m && m.lines.length) playLines(`${p.name} · 호감도 ${m.level}`, m.lines, then);
      else then();
    };
    draw();
  }

  // ── 주간 결산 ──
  function weekEnd() {
    const rep = endWeek(s, rng);
    const events: Line[] = [
      ...(rep.faint ? TRAINING_EVENTS.faint : []),
      ...(rep.outburst ? TRAINING_EVENTS.outburst : []),
      ...(rep.clan === 'warning' ? TRAINING_EVENTS.clanWarning : rep.clan === 'praise' ? TRAINING_EVENTS.clanPraise : []),
    ];
    const show = () => {
      const last = prog.weekIndex + 1 >= period!.weeks;
      fill(
        head('주간 결산'),
        h(
          'ul.kv',
          {},
          h('li', {}, h('b', {}, '용돈'), ` +${rep.allowance.toLocaleString()}엔`),
          rep.faint ? h('li', {}, h('b', {}, '쓰러짐'), ' 다음 주 첫 칸은 강제 휴식') : h('li', {}, h('b', {}, '피로 회복'), ` -${rep.recovered}`),
          rep.outburst ? h('li', {}, h('b', {}, '폭주'), ' 성향이 가문 쪽으로 기울었다') : null,
        ),
        trainingStatus(s),
        h(
          'div.btn-row',
          {},
          h('button.primary', {
            onclick: () => {
              prog.weekIndex++;
              prog.slot = 0;
              if (last) finish();
              else planSlot();
            },
          }, last ? '육성 기간 끝 — 이야기로' : '다음 주'),
        ),
      );
    };
    if (events.length) playLines('주간 결산', events, show);
    else show();
  }

  if (prog.weekIndex >= period.weeks) finish();
  else planSlot();
}

/** 인물 수첩: 알아낸 취향 (모르는 칸은 ???) */
export function notebookView(s: GameState): HTMLElement {
  return h(
    'div.notebook',
    {},
    D.people.map((p) => {
      const known = s.notebook[p.id] ?? [];
      const keys = notebookKeys(p);
      const lv = s.milestones[p.id] ?? 0;
      return h(
        'div.nb-card',
        {},
        portrait(p.name),
        h(
          'div',
          {},
          h('b', {}, `${p.name}  `, h('small', {}, `호감도 ${s.affection[p.id]}${lv ? ` · 이벤트 ${lv}까지 봄` : ''}`)),
          h('ul', {}, keys.map((k) => h('li' + (known.includes(k) ? '' : '.unknown'), {}, known.includes(k) ? noteText(D, k) : '???'))),
        ),
      );
    }),
  );
}
