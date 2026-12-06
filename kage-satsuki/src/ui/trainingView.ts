// 육성 기간의 기본 화면(홈 허브): 육성·대화·외출·상점·원작 사건으로.
// 계산은 engine/training.ts, 내용은 data/training.ts.

import { findCharacter } from '../data/characters';
import { SPAR_PARTNERS, TRAINING, TRAINING_EVENTS } from '../data/training';
import { statGrade } from '../engine/state';
import { bgm, sfx } from './audio';
import { effectToasts, toast } from './fx';
import {
  availableChars,
  awayChars,
  buy,
  calendar,
  canGift,
  endWeek,
  findItem,
  findPeriod,
  findPerson,
  forcedRestPlan,
  giveGift,
  invitable,
  isGift,
  notebookKeys,
  noteText,
  runSlot,
  slotOptions,
  SLOTS,
  takeMilestone,
  talk,
  topicChoices,
  TRAIN_TUNING,
  useItem,
  type Line,
  type ScheduleKind,
  type ScheduleOption,
  type SlotPlan,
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

export interface HubOptions {
  /** 육성 뒤에 이어지는 원작 사건 이름 (「원작 사건으로」 카드·카운트다운) */
  eventTitle?: string;
  /** 확인 창 (임베드 화면에서는 confirm 이 막혀 있어 화면 안의 창을 쓴다) */
  ask: (message: string, onYes: () => void) => void;
  onDone: () => void;
}

type Kids = (Node | string | null | undefined | false | (Node | string | null | undefined | false)[])[];
const flat = (kids: Kids) => kids.flat().filter((c) => c != null && c !== false) as (Node | string)[];

/** 기본 화면(홈 허브): 육성 기간 동안 한 주 4칸(평일 3 + 주말 1)을 여기서 쓴다 */
export function mountHub(host: HTMLElement, periodId: string, s: GameState, opts: HubOptions) {
  const period = findPeriod(D, periodId);
  const root = h('div.hub', { onclick: (e: Event) => e.stopPropagation() });
  host.append(root);
  const finish = () => {
    root.remove();
    opts.onDone();
  };
  if (!period) {
    root.append(h('div.panel', {}, h('h2', {}, '육성'), h('p.muted', {}, `육성 기간 데이터가 없습니다: ${periodId}`), h('button.primary', { onclick: finish }, '계속')));
    return;
  }
  if (!s.training || s.training.period !== periodId) s.training = { period: periodId, weekIndex: 0, slot: 0 };
  const prog = s.training;
  const event = opts.eventTitle ?? '다음 이야기';
  bgm('home');

  const top = h('div.hub-top');
  const left = h('div.hub-left');
  const main = h('div.hub-main');
  const bottom = h('div.hub-bottom');
  root.append(top, left, main, bottom);
  const show = (...kids: Kids) => main.replaceChildren(...flat(kids));

  const weeksLeft = () => Math.max(1, period.weeks - prog.weekIndex);
  const lastWeek = () => period.weeks - prog.weekIndex <= 1;
  const head = (title: string, sub?: string) => h('div.hub-head', {}, h('h2', {}, title), sub ? h('small', {}, sub) : null);
  const back = (fn: () => void = home, label = '돌아가기') => h('div.btn-row', {}, h('button.ghost', { onclick: fn }, label));

  // TODO 대사 검수: 기본 화면 혼잣말 (상태에 따라 한 줄, 임시 문장)
  function monologue(): string {
    if (s.fatigue >= 70) return '…오늘은 붓도 무겁다.';
    if (s.stress >= 70) return '…선이 자꾸 떨린다. 바람이라도 쐬어야겠어.';
    if (lastWeek()) return '곧이다. 손끝을 가다듬어 두자.';
    if (s.money < 1500) return '지갑이 가볍다. 물감값은 남겨 둬야 하는데.';
    if (s.aesthetic >= 8) return '요즘은 어디를 봐도 선이 보인다.';
    return '오늘은 어떤 선을 그을까.';
  }

  function topPerson() {
    const best = [...D.people].sort((a, b) => s.affection[b.id] - s.affection[a.id])[0];
    return best && s.affection[best.id] > 0 ? best : undefined;
  }

  /** 위·왼쪽·아래 띠를 지금 상태로 다시 그린다 */
  function bands() {
    const cal = calendar(period!, Math.min(prog.weekIndex, period!.weeks - 1));
    const slotText = prog.slot < 3 ? `평일 ${Math.min(prog.slot, 2) + 1}/3` : '주말';
    top.replaceChildren(
      h('div.hub-date', {}, h('b', {}, `${cal.month}월 ${cal.week}주차`), h('span', {}, ` · ${slotText}`)),
      h('div.hub-period', {}, period!.title),
      h('div.hub-money', {}, `${s.money.toLocaleString()}엔`),
      h('div.hub-count' + (lastWeek() ? '.soon' : ''), {}, `「${event}」까지 ${weeksLeft()}주`),
    );
    const full = h('img.hub-full', { src: 'portraits/satsuki_full.jpg', alt: '사츠키', onerror: (e: Event) => (e.target as HTMLElement).replaceWith(h('div.hub-full.empty', {}, '사츠키')) });
    left.replaceChildren(full, h('div.hub-mono', {}, monologue()));
    const best = topPerson();
    const gauge = (label: string, v: number, cls: string) =>
      h('div.hub-gauge', {}, h('span', {}, label), h('div.meter.' + cls + (v >= 70 ? '.warn' : ''), {}, h('div.meter-fill', { style: `width:${v}%` })), h('b', {}, String(v)));
    bottom.replaceChildren(
      h(
        'div.hub-stats',
        {},
        STAT_IDS.map((k) =>
          h(
            'div.hub-stat',
            {},
            h('span', {}, STAT_LABELS[k]),
            h('div.meter.stat', {}, h('div.meter-fill', { style: `width:${(s.stats[k] / 999) * 100}%` })),
            h('b.grade', {}, statGrade(s.stats[k])),
            h('small', {}, String(s.stats[k])),
          ),
        ),
      ),
      h('div.hub-gauges', {}, gauge('피로', s.fatigue, 'fatigue'), gauge('스트레스', s.stress, 'stress')),
      h(
        'div.hub-best',
        {},
        best ? portrait(best.name) : h('div.t-face', {}, '—'),
        h('div', {}, h('small', {}, '가장 가까운 사람'), h('b', {}, best ? `${best.name} ♥${s.affection[best.id]}` : '아직 없음')),
      ),
    );
  }

  // ── 대사 몇 줄 (단계 이벤트·결산 이벤트) ──
  function playLines(title: string, lines: Line[], then: () => void) {
    let i = 0;
    const step = () => {
      if (i >= lines.length) return then();
      const l = lines[i++];
      const ch = l.speaker ? findCharacter(l.speaker) : undefined;
      show(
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

  // ── 기본 화면: 카드 5장 ──
  function home() {
    if (prog.weekIndex >= period!.weeks) return finish();
    if (prog.slot >= SLOTS.length) return weekEnd();
    bands();
    if (prog.slot === 0 && s.forcedRest) {
      s.forcedRest = false;
      return playLines('강제 휴식', TRAINING_EVENTS.forcedRest, () => execute(forcedRestPlan(D), '강제 휴식'));
    }
    const slot = SLOTS[prog.slot];
    const outingOk = slot.kinds.includes('outing');
    const card = (icon: string, name: string, desc: string, fn: () => void, o: { disabled?: boolean; glow?: boolean } = {}) =>
      h(
        'button.hub-card' + (o.glow ? '.glow' : ''),
        { disabled: !!o.disabled, onclick: () => { sfx('ui_select'); fn(); } },
        h('span.hub-icon', {}, icon),
        h('span.hub-card-text', {}, h('b', {}, name), h('small', {}, desc)),
      );
    show(
      lastWeek() ? h('div.hub-notice', {}, `이번 주가 끝나면 「${event}」가 시작된다`) : null,
      h(
        'div.hub-cards',
        {},
        card('筆', '육성', slot.id === 'weekend' ? '임무 · 휴식' : '수업 · 훈련 · 임무 · 휴식', train),
        card('話', '대화', '만날 수 있는 사람을 찾아간다', talkMenu),
        card('出', '외출', outingOk ? '장소를 골라 나간다 · 누군가 만날지도' : '금요일·주말에만 나갈 수 있다', outing, { disabled: !outingOk }),
        card('店', '상점', '선물 · 장비 · 회복 (칸을 쓰지 않는다)', shop),
        card('劇', '원작 사건으로', `「${event}」`, toEvent, { glow: lastWeek() }),
      ),
    );
  }

  // ── 육성: 수업·훈련·임무·휴식 ──
  function train() {
    const groups = slotOptions(D, period!, prog.slot, s).filter((g) => g.kind !== 'outing');
    let kind = groups[0]?.kind;
    const draw = () => {
      const g = groups.find((x) => x.kind === kind);
      if (!g) return show(head('육성'), h('p.muted', {}, '지금 할 수 있는 것이 없다.'), back());
      show(
        head('육성', SLOTS[prog.slot].label),
        h('div.t-tabs', {}, groups.map((x) => h('button' + (x.kind === kind ? '.on' : ''), { onclick: () => { kind = x.kind; draw(); } }, x.label))),
        h('p.muted', {}, g.desc),
        h('div.t-opts', {}, g.options.map((o) => h('button.t-opt', { onclick: () => choosePartner(g.kind, o, draw) }, h('b', {}, o.label), o.desc ? h('small', {}, o.desc) : null, gainText(o)))),
        back(),
      );
    };
    draw();
  }

  function choosePartner(kind: ScheduleKind, o: ScheduleOption, redo: () => void) {
    const base: SlotPlan = { kind, option: o.id };
    const avail = availableChars(D, period!, s);
    const inv = kind === 'outing' && SLOTS[prog.slot].id === 'weekend' ? invitable(D, period!, s) : [];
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
      for (const c of inv) choices.push({ label: `${findPerson(D, c)!.name}에게 약속을 잡는다 (호감도 +${TRAIN_TUNING.inviteBonus})`, plan: { ...base, invite: c } });
    }
    show(
      head(o.label),
      h('p', {}, o.partner === 'spar' ? '대련 상대는?' : o.partner === 'mission' ? '동행할 사람은? (동행하면 성공률이 오르고, 끝나고 이야기할 수 있다)' : '누군가 불러낼까?'),
      h('div.t-opts', {}, choices.map((c) => h('button.t-opt', { onclick: () => execute(c.plan) }, c.label))),
      back(redo),
    );
  }

  function gainText(o: ScheduleOption) {
    const parts = Object.entries(o.gains ?? {})
      .filter(([, v]) => v)
      .map(([k, v]) => `${STAT_LABELS[k as StatId]}+${v}`);
    if (o.fatigue) parts.push(`피로${o.fatigue > 0 ? '+' : ''}${o.fatigue}`);
    if (o.stress) parts.push(`스트레스${o.stress > 0 ? '+' : ''}${o.stress}`);
    if (o.cost) parts.push(`${o.cost.toLocaleString()}엔`);
    if (o.mission) parts.push(`보수 ${o.mission.reward.toLocaleString()}엔`);
    return parts.length ? h('span.t-gain', {}, parts.join(' · ')) : null;
  }

  function describe(plan: SlotPlan) {
    const sc = D.schedules.find((x) => x.kind === plan.kind)!;
    const o = sc.options.find((x) => x.id === plan.option)!;
    return `${sc.label} · ${o.label}`;
  }

  // ── 실행과 결과 (칸 하나 사용) ──
  function execute(plan: SlotPlan, title?: string) {
    const before = { fatigue: s.fatigue, stress: s.stress, money: s.money };
    const r = runSlot(D, period!, s, plan, rng);
    prog.slot++; // 이어하기 때 같은 칸을 두 번 돌리지 않도록 바로 넘긴다
    effectToasts({ stats: r.gains, aesthetic: r.aesthetic });
    if (r.invited && r.met) effectToasts({ affection: { [r.met]: TRAIN_TUNING.inviteBonus } });
    const delta = (n: number, unit = '') => `${n > 0 ? '+' : ''}${n}${unit}`;
    const changes = [
      ...Object.entries(r.gains).map(([k, v]) => `${STAT_LABELS[k as StatId]} ${delta(v!)}`),
      s.fatigue !== before.fatigue ? `피로 ${delta(s.fatigue - before.fatigue)}` : '',
      s.stress !== before.stress ? `스트레스 ${delta(s.stress - before.stress)}` : '',
      s.money !== before.money ? `${delta(s.money - before.money, '엔')}` : '',
    ].filter(Boolean);
    bands();
    show(
      head(title ?? describe(plan)),
      title ? h('h3', {}, describe(plan)) : null,
      r.lines.map((l) => h('p', {}, l)),
      changes.length ? h('div.chips', {}, changes.map((c) => h('span.chip.on', {}, c))) : null,
      h('div.btn-row', {}, h('button.primary', { onclick: () => (r.met ? encounter(r.met, !!r.invited, home) : home()) }, r.met ? '누군가 다가온다…' : '다음')),
    );
  }

  // ── 대화: 찾아갈 사람 고르기 (칸 하나 사용) ──
  function talkMenu() {
    const avail = availableChars(D, period!, s);
    const away = awayChars(D, period!, s);
    show(
      head('대화', '누구를 찾아갈까'),
      h(
        'div.hub-people',
        {},
        D.people.map((p) => {
          const ok = avail.includes(p.id);
          const aff = s.affection[p.id];
          const next = TRAIN_TUNING.milestoneLevels.find((lv) => lv > (s.milestones[p.id] ?? 0));
          const hearts = '♥'.repeat(Math.min(5, Math.floor(aff / 20))) + '♡'.repeat(5 - Math.min(5, Math.floor(aff / 20)));
          const sub = !ok
            ? away.find((a) => a.id === p.id)?.reason ?? '만날 수 없다'
            : next === undefined
              ? '이야기를 모두 나눴다'
              : aff >= next
                ? '이야기가 하나 기다리고 있다'
                : `다음 이야기까지 ♥${next - aff}`;
          return h(
            'button.hub-person' + (ok ? '' : '.away'),
            {
              disabled: !ok,
              onclick: () => {
                sfx('ui_select');
                prog.slot++;
                bands();
                encounter(p.id, false, home);
              },
            },
            portrait(p.name),
            h('span.hub-person-text', {}, h('b', { style: `color:${findCharacter(p.name)?.color ?? 'inherit'}` }, p.name), h('span.hearts', {}, `${hearts} ${aff}`), h('small', {}, sub)),
          );
        }),
      ),
      back(),
    );
  }

  // ── 만남: 대화·선물 ──
  function encounter(who: CharId, invited: boolean, then: () => void) {
    const p = findPerson(D, who)!;
    let talked = false;
    let gifted = false;
    let said: Line | null = null;
    let info = '';
    const color = findCharacter(p.name)?.color;
    const draw = () => {
      bands();
      const lines = said ? [said] : [{ speaker: '', text: invited ? `${p.name}와(과) 약속한 장소에서 만났다.` : `${p.name}을(를) 만났다.` }];
      const giftable = canGift(s, who) && !gifted;
      show(
        head(p.name, `호감도 ${s.affection[who]}`),
        h(
          'div.t-line',
          {},
          portrait(p.name),
          h('div', {}, lines.map((l) => h('div', {}, l.speaker ? h('b', { style: `color:${color ?? 'var(--gold)'}` }, l.speaker) : null, h('p', {}, l.text)))),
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
    const after = (delta: number, learned: string[]) => {
      if (delta) effectToasts({ affection: { [who]: delta } });
      info = `호감도 ${delta > 0 ? '+' : ''}${delta}` + (learned.length ? ` · 수첩: ${learned.map((k) => noteText(D, k)).join(', ')}` : '');
      draw();
    };
    const chooseTopic = () => {
      const topics = topicChoices(D, who, rng);
      const known = s.notebook[who] ?? [];
      show(
        head(p.name, '무슨 이야기를 할까'),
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
                  after(r.delta, r.learned);
                },
              },
              h('b', {}, t.label),
              known.includes(`like:${t.id}`) ? h('small', {}, '♥ 좋아하는 화제') : known.includes(`dislike:${t.id}`) ? h('small', {}, '✕ 싫어하는 화제') : null,
            ),
          ),
        ),
        back(draw),
      );
    };
    const chooseGift = () => {
      const known = s.notebook[who] ?? [];
      const items = Object.entries(s.inventory).filter(([id, n]) => n > 0 && isGift(D, id));
      show(
        head(p.name, '무엇을 줄까'),
        items.length || s.paintings ? null : h('p.muted', {}, '줄 물건이 없다. 상점에서 사거나, 휴식에서 그림을 그리자.'),
        h(
          'div.t-opts',
          {},
          s.paintings ? h('button.t-opt', { onclick: () => doGift('painting') }, h('b', {}, `초상화 (${s.paintings}장)`), h('small', {}, '미학이 높을수록 기뻐한다')) : null,
          items.map(([id, n]) =>
            h(
              'button.t-opt',
              { onclick: () => doGift(id) },
              h('b', {}, `${findItem(D, id)?.label ?? id} ×${n}`),
              known.includes(`gift:${id}`) ? h('small', {}, '♥ 좋아할 것 같다') : known.includes(`nogift:${id}`) ? h('small', {}, '✕ 별로인 것 같다') : null,
            ),
          ),
        ),
        back(draw),
      );
    };
    const doGift = (item: string) => {
      const r = giveGift(D, s, who, item);
      if (!r) return draw();
      gifted = true;
      said = { speaker: p.name, text: r.line };
      after(r.delta, r.learned);
    };
    const leave = () => {
      const m = takeMilestone(D, s, who);
      if (m && m.lines.length) playLines(`${p.name} · 호감도 ${m.level}`, m.lines, then);
      else then();
    };
    draw();
  }

  // ── 외출: 장소 카드 (만날 수 있는 사람 얼굴) ──
  function outing() {
    const g = slotOptions(D, period!, prog.slot, s).find((x) => x.kind === 'outing');
    const all = D.schedules.find((x) => x.kind === 'outing')?.options ?? [];
    const avail = availableChars(D, period!, s);
    show(
      head('외출', '어디로 갈까'),
      h(
        'div.hub-places',
        {},
        all.map((o) => {
          const ok = !!g?.options.some((x) => x.id === o.id);
          const faces = (o.meet?.chars ?? []).filter((c) => avail.includes(c));
          return h(
            'button.hub-place',
            { disabled: !ok, onclick: () => { sfx('ui_select'); choosePartner('outing', o, outing); } },
            h('b', {}, o.label),
            h('small', {}, ok ? (o.desc ?? '기분 전환') : o.cost ? `${o.cost.toLocaleString()}엔이 필요하다` : '지금은 갈 수 없다'),
            h('span.hub-faces', {}, faces.length ? faces.map((c) => portrait(findPerson(D, c)!.name)) : h('small.muted', {}, '아는 얼굴은 없을 것 같다')),
          );
        }),
      ),
      back(),
    );
  }

  // ── 상점: 선물·장비·회복 (칸을 쓰지 않는다) ──
  function shop() {
    type Tab = 'gift' | 'gear' | 'heal';
    const TABS: [Tab, string][] = [['gift', '선물'], ['gear', '장비'], ['heal', '회복']];
    let tab: Tab = 'gift';
    let msg = '';
    const draw = () => {
      bands();
      const items = D.items.filter((it) => (it.kind ?? 'gift') === tab);
      show(
        head('상점', `${s.money.toLocaleString()}엔`),
        h('div.t-tabs', {}, TABS.map(([t, label]) => h('button' + (t === tab ? '.on' : ''), { onclick: () => { tab = t; msg = ''; draw(); } }, label))),
        h('p.muted', {}, tab === 'gift' ? '산 물건은 만난 사람에게 선물할 수 있다.' : tab === 'gear' ? '장비는 사는 즉시 몸에 익는다. 하나씩만.' : '회복 아이템은 사 두었다가 여기서 쓴다.'),
        msg ? h('p.t-msg', {}, msg) : null,
        h(
          'div.hub-items',
          {},
          items.map((it) => {
            const have = s.inventory[it.id] ?? 0;
            const owned = it.kind === 'gear' && have > 0;
            return h(
              'div.hub-item' + (it.ugly ? '.ugly' : ''),
              {},
              h('span', {}, h('b', {}, it.label), h('small', {}, `${it.price.toLocaleString()}엔${it.desc ? ` · ${it.desc}` : ''}${have && !owned ? ` · ${have}개 있음` : ''}`)),
              h(
                'span.btn-row',
                {},
                h('button', { disabled: owned || s.money < it.price, onclick: () => purchase(it.id) }, owned ? '갖춤' : '산다'),
                it.kind === 'heal' ? h('button.primary', { disabled: !have, onclick: () => use(it.id) }, `쓴다${have ? ` (${have})` : ''}`) : null,
              ),
            );
          }),
        ),
        back(),
      );
    };
    const purchase = (id: string) => {
      const it = findItem(D, id)!;
      const doBuy = () => {
        if (!buy(D, s, id)) return draw();
        msg = it.ugly ? `${it.label}을(를) 샀다. …샀다.` : `${it.label}을(를) 샀다.`;
        if (it.kind === 'gear' && it.effect) effectToasts(it.effect);
        draw();
      };
      if (!it.ugly) return doBuy();
      show(
        head('상점'),
        h('div.t-line.inner', {}, portrait('사츠키'), h('p', {}, `(${it.label}… 이건 추해. 선이 하나도 안 맞아. 정말 살 거야?)`)), // TODO 대사 검수
        h('div.btn-row', {}, h('button', { onclick: draw }, '그만둔다'), h('button.primary', { onclick: doBuy }, '그래도 산다')),
      );
    };
    const use = (id: string) => {
      const it = findItem(D, id)!;
      if (useItem(D, s, id)) {
        msg = `${it.label}을(를) 썼다.`;
        toast(it.desc ?? it.label, '#9fc7a8');
      }
      draw();
    };
    draw();
  }

  // ── 원작 사건으로: 남은 주를 건너뛴다 ──
  function toEvent() {
    opts.ask(`아직 ${weeksLeft()}주 남았어요. 지금 「${event}」로 갈까요?`, () => {
      prog.weekIndex = period!.weeks;
      prog.slot = 0;
      finish();
    });
  }

  // ── 주간 결산: 4칸을 다 쓰면 작은 창 ──
  function weekEnd() {
    const cal = calendar(period!, prog.weekIndex);
    const rep = endWeek(s, rng);
    // 결산은 한 번만: 창을 띄우기 전에 다음 주로 넘겨 둔다 (그 사이 저장해도 두 번 돌지 않게)
    prog.weekIndex++;
    prog.slot = 0;
    sfx('week_end');
    const ended = prog.weekIndex >= period!.weeks;
    const events: Line[] = [
      ...(rep.faint ? TRAINING_EVENTS.faint : []),
      ...(rep.outburst ? TRAINING_EVENTS.outburst : []),
      ...(rep.clan === 'warning' ? TRAINING_EVENTS.clanWarning : rep.clan === 'praise' ? TRAINING_EVENTS.clanPraise : []),
    ];
    const popup = () => {
      bands();
      show(
        h(
          'div.hub-pop',
          {},
          h('h3', {}, `${cal.month}월 ${cal.week}주차 끝`),
          h(
            'ul.kv',
            {},
            h('li', {}, h('b', {}, '용돈'), ` +${rep.allowance.toLocaleString()}엔`),
            rep.faint ? h('li', {}, h('b', {}, '쓰러짐'), ' 다음 주 첫 칸은 강제 휴식') : h('li', {}, h('b', {}, '피로 회복'), ` −${rep.recovered}`),
            rep.outburst ? h('li', {}, h('b', {}, '폭주'), ' 성향이 가문 쪽으로 기울었다') : null,
            rep.clan === 'praise' ? h('li', {}, h('b', {}, '가문'), ' 칭찬과 함께 돈이 왔다 +2,000엔') : null,
            rep.clan === 'warning' ? h('li', {}, h('b', {}, '가문'), ' 경고 편지 · 스트레스 +10') : null,
          ),
          ended ? h('p.hub-notice', {}, `「${event}」가 시작된다.`) : null,
          h('div.btn-row', {}, h('button.primary', { onclick: () => (ended ? finish() : home()) }, ended ? '이야기로' : '다음 주')),
        ),
      );
    };
    if (events.length) playLines('주간 결산', events, popup);
    else popup();
  }

  home();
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
