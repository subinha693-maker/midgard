// 거점(도쿄 고전) 생활: 날짜, 임무 게시판·임무 진행, 상점, 수련
// 데이터: data/missions.js, data/shops.js, data/training.js
// 대사 파일에서 부르는 동작: { board: true } { mission: "clear" | "retreat" } { shop: "ID" } { train: true } { day: "next" }

// ───────────── 날짜 ─────────────
// 하루가 지나는 때: 기숙사 침대에서 잘 때, 임무에서 돌아올 때 (data/config 의 missionTakesDay, 임무의 takesDay)
const Day = {
  get() { return Number(Flags.get('날짜')) || 1; },

  next(opt = {}) {
    Flags.add('날짜', 1);
    if (Flags.get('공백기')) Flags.add('공백기_일수', 1);
    if (!opt.quiet) UI.toast(fillText(DATA.texts.dayStart, { day: this.get() }));
  },
};

// ───────────── 임무 ─────────────
const Mission = {
  def(id) { return DATA.missions && DATA.missions[id]; },
  clears(id) { return Number(Flags.get('임무완료_' + id)) || 0; },
  current() { return Game.state && Game.state.mission ? Game.state.mission : null; },

  // 메인진행 + 1 번째(order) 메인 후보들 (OC 별 결말처럼 같은 order 가 여럿일 수 있음)
  nextMains() {
    const next = (Number(Flags.get('메인진행')) || 0) + 1;
    return Object.entries(DATA.missions || {}).filter(([id, m]) => m.kind === 'main' && m.order === next && !this.clears(id));
  },

  // 지금 열린 메인 임무 (후보 중 조건이 맞는 첫 것). 없으면 null
  openMain() {
    const hit = this.nextMains().find(([id, m]) => Cond.test(m.if));
    return hit ? hit[0] : null;
  },

  // 다음 메인 임무가 있긴 한데 아직 조건이 안 맞는지 (게시판에 '아직' 줄을 보여 줄 때)
  lockedMain() {
    if (this.openMain()) return null;
    const c = this.nextMains();
    return c.length ? c[0][0] : null;
  },

  // 받을 수 있는 서브 임무
  //  · gapDay 가 있으면 공백기 그 날짜부터 게시판에 붙는다 (공백기가 길어질수록 늘어남)
  //  · repeat 가 아니면 한 번 끝내면 사라짐
  //  · 3장(시부야의 하룻밤)부터는 chapter 가 3 이상인 서브만 (예전 장 서브는 받을 수 없음)
  openSubs() {
    const gap = !!Flags.get('공백기'), gd = Number(Flags.get('공백기_일수')) || 0;
    const ch = Number(Flags.get('장')) || 1;
    return Object.entries(DATA.missions || {}).filter(([id, m]) => {
      if (m.kind !== 'sub') return false;
      if (ch >= 3 && !((m.chapter || 0) >= ch)) return false;   // 3장부터는 그 장의 서브만
      if (!m.repeat && this.clears(id)) return false;
      if (m.gapDay !== undefined && !(gap && gd >= m.gapDay)) return false;
      return Cond.test(m.if);
    }).map(([id]) => id);
  },

  rewardText(m) {
    const T = DATA.texts, r = m.reward || {};
    const parts = [];
    if (r.exp) parts.push(`경험치 ${r.exp}`);
    if (r.yen) parts.push(`${r.yen}${T.currency}`);
    for (const [id, n] of Object.entries(r.items || {})) parts.push(`${Inv.name(id)}×${n}`);
    return parts.join(' · ') || '—';
  },

  // 게시판 → 고른 임무 ID (그만두면 null)
  //  onlyMain: true 면 메인 임무만 (시부야 천막의 이지치처럼)
  async board(onlyMain = false) {
    const T = DATA.texts;
    const entries = [];
    const main = this.openMain();
    if (main) entries.push({ id: main, kind: 'main' });
    else {
      const lk = this.lockedMain();
      if (lk) entries.push({ id: lk, kind: 'locked' });
    }
    if (!onlyMain) for (const id of this.openSubs()) entries.push({ id, kind: 'sub' });
    if (!entries.length) { await UI.say({ text: T.boardEmpty }); UI.msg.hide(); return null; }

    const items = entries.map(e => {
      const m = this.def(e.id);
      if (e.kind === 'locked') return { label: `${T.boardMain} ${T.boardLocked}`, enabled: false,
        desc: fillText(m.lockedHint || T.boardLockedHint) };
      const tag = e.kind === 'main' ? T.boardMain : T.boardSub;
      const times = m.repeat && this.clears(e.id) ? `  (${this.clears(e.id)}회 완료)` : '';
      return {
        label: `${tag} ${m.name}`, right: m.grade || '', color: e.kind === 'main' ? '#ffd27a' : undefined,
        desc: `${fillText(m.desc || '')}\n장소: ${m.place || '?'}   의뢰: ${m.client || '고전'}${times}\n보상: ${this.rewardText(m)}`,
      };
    });
    const gap = Flags.get('공백기') ? `   ${fillText(T.boardGap, { n: Flags.get('공백기_일수') })}` : '';
    const clock = Flags.get('시각') ? `   ${Flags.get('시각')}` : '';
    const title = `${onlyMain ? T.boardTitleCamp : T.boardTitle}   ${fillText(T.dayLabel, { day: Day.get() })}${onlyMain ? clock : gap}`;
    const w = UI.openList({ x: 40, y: 236, w: SCREEN_W - 80, rows: 7, items, title, alpha: 1,
      helpBox: { x: 40, y: 24, w: SCREEN_W - 80, h: 200 } });
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0) return null;
        const e = entries[i];
        const m = this.def(e.id);
        if (await UI.confirm(fillText(T.missionConfirm, { name: m.name }))) return e.id;
      }
    } finally { w.close(); }
  },

  // 임무 시작: 브리핑 → 필드 맵으로 → 장막 → 도입 장면
  async start(id, run) {
    const m = this.def(id);
    if (!m) { Loader.warn(`임무 "${id}" 가 data/missions.js 에 없습니다`); return; }
    if (!DATA.maps[m.map]) { Loader.warn(`임무 "${id}": 맵 "${m.map}" 이 없습니다`); return; }
    const st = Game.state;
    st.mission = { id, veil: false, back: { mapId: st.mapId, x: st.x, y: st.y, dir: st.dir } };
    // 메인 임무는 공백기를 끝낸다. 후퇴·패배하면 되돌릴 수 있게 시작 전 값을 적어 둔다.
    if (m.kind === 'main') {
      st.mission.prevGap = { gap: !!Flags.get('공백기'), days: Number(Flags.get('공백기_일수')) || 0 };
      Flags.set('공백기', false); Flags.set('공백기_일수', 0);
    }
    Flags.set('진행임무', id);
    Flags.set('임무중', true);
    if (m.briefing) await this.scene(m.briefing, run);
    // 게스트 합류 (임무가 끝나면 자동으로 빠짐)
    for (const g of m.guests || []) if (Party.join(g)) UI.toast(fillText(DATA.texts.joined, { name: Party.name(g) }));
    UI.msg.hide();
    const pos = m.pos || DATA.maps[m.map].start || [1, 1];
    await Field.warp(m.map, pos[0], pos[1], m.dir || 'up', { fade: true });
    if (Field.faded) await Field.fade('in', 20);   // 브리핑 장면이 화면을 어둡게 해 두었으면
    if (m.veil !== false) {
      await Field.veilDown(m.chant !== undefined ? m.chant : DATA.texts.veilChant);
      st.mission.veil = true;
    }
    if (m.intro) await this.scene(m.intro, run);
  },

  scene(id, run) {
    if (!ScriptPlayer.has(id)) { Loader.warn(`임무 장면 "${id}" 가 없습니다`); return; }
    return ScriptPlayer.exec(DATA.script[id], Object.assign({}, run, { stop: false }));
  },

  // 임무 완료: 장막이 걷히고 → 보상 → 거점으로
  async clear(run) {
    const cur = this.current();
    if (!cur) { Loader.warn('임무 완료: 진행 중인 임무가 없습니다'); return; }
    const T = DATA.texts, m = this.def(cur.id) || {};
    if (Field.frozen) Field.freeze(false);   // 정지 연출 중이면 풀어야 장막·이동 연출이 돈다
    if (cur.veil) await Field.veilUp();
    UI.msg.hide();
    // 보상 (silentClear: 결과 창 없이 조용히 — 마지막 막처럼 분위기를 끊지 않을 때)
    const r = m.reward || {};
    const lines = [fillText(T.missionCleared, { name: m.name || cur.id }), ''];
    let res = [];
    if (r.exp) { res = Party.giveExp(r.exp, 'all'); lines.push(`경험치  +${r.exp}`); }
    if (r.yen) { Inv.addYen(r.yen); lines.push(`${T.currency}  +${r.yen}`); }
    for (const [id, n] of Object.entries(r.items || {})) { Inv.add(id, n); lines.push(`${Inv.name(id)}  ×${n}`); }
    if (!m.silentClear) {
      await UI.showText(158, 150, 500, 60 + lines.length * 32, lines.join('\n'), { size: 21 });
      await Party.announce(res);
    }
    // 기록
    Flags.add('임무완료_' + cur.id, 1);
    if (m.kind === 'main') Flags.add('메인진행', 1);
    if (m.clearSet) for (const [k, v] of Object.entries(m.clearSet)) Flags.set(k, v);
    // 메인을 끝내면 공백기 시작. 돌아온 날이 공백기 0일째 (하루가 지난 뒤에 켠다)
    await this.goHome(cur, m, run, m.after, { gapStart: m.kind === 'main' });
  },

  // 메인 임무를 끝내지 못했을 때 (후퇴·패배) 시작 전 공백기 상태로 되돌린다
  restoreGap(cur) {
    if (!cur || !cur.prevGap) return;
    Flags.set('공백기', cur.prevGap.gap);
    Flags.set('공백기_일수', cur.prevGap.days);
  },

  // 패배 후 세이브가 없을 때 돌아갈 곳: data/config 의 defeatHome 중 조건이 맞는 첫 곳, 없으면 시작 지점
  defeatHome() {
    const cfg = DATA.config;
    const h = (cfg.defeatHome || []).find(x => Cond.test(x.if));
    return h ? { map: h.map, pos: h.pos, dir: h.dir || 'down' } : { map: cfg.startMap, pos: cfg.startPos, dir: cfg.startDir };
  },

  // 패배 후 세이브가 없을 때: 임무를 없던 일로 (게스트 빠짐, 공백기 복구)
  abandon() {
    const cur = this.current();
    if (!cur) return;
    this.restoreGap(cur);
    const m = this.def(cur.id) || {};
    if (m.guests || m.dropGuests) Game.state.party = Game.state.party.filter((p, i) => i === 0 || Party.isOC(p.id));
    Game.state.mission = null;
    Flags.set('진행임무', '');
    Flags.set('임무중', false);
  },

  // 임무 포기 (보상 없음)
  async retreat(run) {
    const cur = this.current();
    if (!cur) return;
    if (Field.frozen) Field.freeze(false);
    if (cur.veil) await Field.veilUp();
    this.restoreGap(cur);
    // 포기는 장면으로 이어지지 않으므로: retreatTo 가 있으면 그곳으로, 화면은 항상 다시 밝힌다
    const m = this.def(cur.id) || {};
    await this.goHome(cur, { ...m, returnTo: m.retreatTo || m.returnTo, silentClear: false }, run, null);
  },

  async goHome(cur, m, run, afterScene, opt = {}) {
    Game.state.mission = null;
    // 임무 동안 합류한 게스트는 모두 빠진다 (게스트가 있었던 임무만)
    if (m.guests || m.dropGuests) Game.state.party = Game.state.party.filter((p, i) => i === 0 || Party.isOC(p.id));
    Flags.set('진행임무', '');
    Flags.set('임무중', false);
    const back = m.returnTo || DATA.config.missionReturn || cur.back;
    const map = back.map || back.mapId;
    const pos = back.pos || [back.x, back.y];
    await Field.warp(map, pos[0], pos[1], back.dir || 'down', { fade: true });
    // silentClear 임무(마지막 막)는 어두운 채로 다음 장면(엔딩)으로
    if (Field.faded && !m.silentClear) await Field.fade('in', 20);
    // 날짜: 임무의 takesDay 가 우선, 없으면 data/config 의 missionTakesDay
    const takes = m.takesDay !== undefined ? m.takesDay : DATA.config.missionTakesDay !== false;
    if (takes) Day.next();
    if (opt.gapStart) { Flags.set('공백기', true); Flags.set('공백기_일수', 0); }
    if (afterScene) await this.scene(afterScene, run);
  },
};

// ───────────── 상점 ─────────────
const Shop = {
  // 진열 중인 물건: data/shops.js 의 goods 중 if 가 맞는 것
  goods(s) {
    return (s.goods || []).map(g => typeof g === 'string' ? { item: g } : g)
      .filter(g => Inv.info(g.item) && Cond.test(g.if));
  },
  price(g) { return g.price !== undefined ? g.price : (Inv.info(g.item).price || 0); },
  sellPrice(id) { return Math.floor((Inv.info(id).price || 0) * (DATA.config.sellRate ?? 0.5)); },

  async open(id) {
    const s = DATA.shops && DATA.shops[id];
    if (!s) { Loader.warn(`상점 "${id}" 가 data/shops.js 에 없습니다`); return; }
    const T = DATA.texts;
    UI.msg.hide();
    const yenWin = UI.panel(SCREEN_W - 236, 16, 220, 56, '');
    const showYen = () => yenWin.setText(`${Game.state.yen.toLocaleString()} ${T.currency}`);
    showYen();
    const title = UI.panel(16, 16, SCREEN_W - 264, 56, s.name || '상점');
    const cmd = UI.openList({ x: 16, y: 84, w: 200, alpha: 1, items: [{ label: T.shopBuy }, { label: T.shopSell }, { label: T.shopLeave }] });
    try {
      while (true) {
        const c = await cmd.choose();
        if (c < 0 || c === 2) break;
        if (c === 0) await this.buy(s, showYen);
        if (c === 1) await this.sell(showYen);
      }
    } finally { cmd.close(); yenWin.destroy(); title.destroy(); }
  },

  async buy(s, showYen) {
    const T = DATA.texts;
    const list = this.goods(s);
    if (!list.length) { await UI.showText(228, 200, 400, 80, T.shopEmpty); return; }
    const label = g => {
      const it = Inv.info(g.item), p = this.price(g);
      const own = Inv.count(g.item);
      return { label: it.name, right: `${p}${T.currency}`, enabled: p <= Game.state.yen,
               color: g.new && Cond.test(g.new) ? '#a8ffcf' : undefined,
               desc: `${it.desc || ''}\n${T.shopOwned} ${own}` };
    };
    const w = UI.openList({ x: 228, y: 184, w: SCREEN_W - 244, rows: 9, items: list.map(label), alpha: 1,
      helpBox: { x: 228, y: 84, w: SCREEN_W - 244, h: 92 } });
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0) break;
        const g = list[i], p = this.price(g);
        const max = Math.min(99, p > 0 ? Math.floor(Game.state.yen / p) : 99);
        const n = await this.quantity(Inv.name(g.item), p, Math.max(1, max));
        if (n <= 0) continue;
        Inv.addYen(-p * n);
        Inv.add(g.item, n);
        showYen();
        UI.toast(fillText(T.shopBought, { name: Inv.name(g.item), n }));
        w.setItems(list.map(label));
      }
    } finally { w.close(); }
  },

  async sell(showYen) {
    const T = DATA.texts;
    const ids = () => Inv.list((id, it) => it.kind !== 'key' && (it.price || 0) > 0);
    let list = ids();
    if (!list.length) { await UI.showText(228, 200, 400, 80, T.shopNothingToSell); return; }
    const items = () => list.map(id => ({ label: Inv.name(id), right: `${this.sellPrice(id)}${T.currency}  ×${Inv.count(id)}`,
      desc: Inv.info(id).desc || '' }));
    const w = UI.openList({ x: 228, y: 184, w: SCREEN_W - 244, rows: 9, items: items(), alpha: 1,
      helpBox: { x: 228, y: 84, w: SCREEN_W - 244, h: 92 } });
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0) break;
        const id = list[i], p = this.sellPrice(id);
        const n = await this.quantity(Inv.name(id), p, Inv.count(id));
        if (n <= 0) continue;
        Inv.add(id, -n);
        Inv.addYen(p * n);
        showYen();
        UI.toast(fillText(T.shopSold, { name: Inv.name(id), n }));
        list = ids();
        if (!list.length) break;
        w.setItems(items());
      }
    } finally { w.close(); }
  },

  // 수량 고르기: ←→ 1씩, ↑↓ 10씩 → 개수 (취소 0)
  quantity(name, price, max) {
    const T = DATA.texts;
    let n = 1;
    const win = UI.panel(228, 440, SCREEN_W - 244, 92, '', { alpha: 1, depth: 310 });
    const draw = () => win.setText(`${name}   ◀ ${n} ▶\n${T.shopTotal} ${(price * n).toLocaleString()}${T.currency}   (←→ 1개 · ↑↓ 10개)`);
    draw();
    return new Promise(resolve => {
      const node = {
        handleKey: k => {
          if (k === 'left') n = n <= 1 ? max : n - 1;
          else if (k === 'right') n = n >= max ? 1 : n + 1;
          else if (k === 'up') n = Math.min(max, n + 10);
          else if (k === 'down') n = Math.max(1, n - 10);
          else if (k === 'ok' || k === 'cancel') { UI.pop(node); win.destroy(); resolve(k === 'ok' ? n : 0); return; }
          draw();
        },
      };
      UI.push(node);
    });
  },
};

// ───────────── 수련 ─────────────
// 하루 한 번. 고른 수련의 장면을 보여 주고 파티 전원의 능력치가 조금 영구히 오른다.
const Training = {
  doneToday() { return Number(Flags.get('수련_한날')) === Day.get(); },

  async open(run) {
    const D = DATA.training, T = DATA.texts;
    if (!D) { Loader.warn('data/training.js 가 없습니다'); return; }
    if (this.doneToday()) { await UI.say({ text: fillText(D.doneText) }); UI.msg.hide(); return; }
    const menus = D.menus.filter(t => Cond.test(t.if));
    const S = T.stats;
    const gainText = st => Object.entries(st).map(([k, v]) => `${S[k] || k} +${Array.isArray(v) ? v.join('~') : v}`).join('  ');
    const i = await UI.list({ x: 40, y: 170, w: SCREEN_W - 80, rows: Math.min(6, menus.length), title: fillText(D.title), alpha: 1,
      items: menus.map(t => ({ label: t.name, right: gainText(t.stats), desc: fillText(t.desc || '') })),
      helpBox: { x: 40, y: 60, w: SCREEN_W - 80, h: 100 } });
    if (i < 0) return;
    const t = menus[i];
    if (t.lines) await ScriptPlayer.exec(t.lines, Object.assign({}, run, { stop: false }));
    UI.msg.hide();
    // 능력치 영구 상승 (멤버의 bonus 에 쌓인다)
    for (const m of Game.state.party) {
      const got = {};
      for (const [k, v] of Object.entries(t.stats)) {
        const n = Array.isArray(v) ? Phaser.Math.Between(v[0], v[1]) : v;
        if (!n) continue;
        m.bonus = m.bonus || {};
        m.bonus[k] = (m.bonus[k] || 0) + n;
        if (k === 'hp') m.hp += n;
        if (k === 'mp') m.mp += n;
        got[k] = n;
      }
      const txt = Object.entries(got).map(([k, n]) => `${S[k] || k} +${n}`).join('   ');
      if (txt) await UI.say({ text: fillText(T.trainGain, { name: Party.name(m.id), gain: txt }) });
    }
    UI.msg.hide();
    Flags.set('수련_한날', Day.get());
    Flags.add('수련_횟수', 1);
  },
};
