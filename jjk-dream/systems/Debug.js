// 디버그 메뉴 (F9 또는 ` 키). data/config/game_config.js 의 debug: true 일 때만.
const Debug = {
  open: false,

  enabled() { return !!DATA.config.debug || location.hash === '#debug'; },

  async openMain() {
    if (this.open || !this.enabled()) return;
    this.open = true;
    const items = [
      { label: '장면 바로 재생', desc: 'data/script 의 장면을 골라 지금 이 자리에서 재생' },
      { label: '플래그·변수 편집', desc: '확인: 켜기/끄기 · ←→: 숫자 1씩 · PageUp/Down: 10씩' },
      { label: '맵 이동', desc: '다른 맵으로 순간이동' },
      { label: '파티 회복 + 돈 1000엔', desc: '체력·주력 가득, 1000엔 추가' },
      { label: '아이템 받기', desc: 'data/items.js · equipment.js 의 물건을 하나씩' },
      { label: '파티원 넣기/빼기', desc: '게스트를 넣거나 뺀다' },
      { label: '레벨 바꾸기', desc: '←→ 로 1씩, PageUp/Down 으로 10씩' },
      { label: '경험치 주기', desc: '파티 전원에게 경험치. 레벨업·스킬 습득 알림까지 그대로 나옴' },
      { label: '성장 곡선 보기', desc: 'data/actors/oc.js 의 growth 로 계산한 레벨별 능력치' },
      { label: '4급 주령 테스트 전투', desc: 'OC 하나를 시작 레벨로 혼자 세워 4급 주령 무리와 싸워 본다. 끝나면 원래 상태로 돌아감' },
      { label: '임무 바로 시작', desc: 'data/missions.js 의 임무를 게시판 조건과 상관없이 바로 시작' },
      { label: '하루 넘기기', desc: '날짜 +1 (공백기면 공백기 일수도 +1). 서브 임무가 늘어나는지 볼 때' },
      { label: '닫기', desc: '' },
    ];
    const w = UI.openList({ x: 16, y: 120, w: 300, items, title: '디버그',
      helpBox: { x: 16, y: 16, w: SCREEN_W - 32, h: 92 } });
    let playId = null, gainResults = null, testBattle = null, missionId = null;
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0 || i === 12) break;
        if (i === 0) { playId = await this.pickScene(); if (playId) break; }
        if (i === 1) await this.flagEditor();
        if (i === 2) { if (await this.warpMenu()) break; }
        if (i === 3) { Party.healAll(); Inv.addYen(1000); UI.toast('회복 + 1000엔'); }
        if (i === 4) await this.giveItems();
        if (i === 5) await this.partyEdit();
        if (i === 6) await this.levelEdit();
        if (i === 7) { const r = await this.expMenu(); if (r) { gainResults = r; break; } }
        if (i === 8) await this.growthTable();
        if (i === 9) { testBattle = await this.pickTestBattle(); if (testBattle) break; }
        if (i === 10) { missionId = await this.pickMission(); if (missionId) break; }
        if (i === 11) Day.next();
      }
    } finally {
      w.close();
      this.open = false;
    }
    if (playId) ScriptPlayer.play(playId);
    if (gainResults) await Party.announce(gainResults);
    if (testBattle) await this.runTestBattle(testBattle);
    if (missionId) {
      if (Mission.current()) { UI.toast('이미 임무 중입니다 (출구에서 포기하고 다시)'); return; }
      ScriptPlayer.running = true;
      try { await Mission.start(missionId, { stop: false, scene: 'debug' }); }
      finally { ScriptPlayer.running = false; Field.refreshEvents(); }
    }
  },

  async pickMission() {
    const ids = Object.keys(DATA.missions || {});
    const i = await UI.list({ x: 330, y: 120, w: SCREEN_W - 346, rows: 9, title: '어느 임무?',
      helpBox: { x: 16, y: 16, w: SCREEN_W - 32, h: 92 },
      items: ids.map(id => { const m = DATA.missions[id];
        return { label: `${m.kind === 'main' ? '[메인]' : '[서브]'} ${m.name}`, right: id,
                 desc: `완료 ${Mission.clears(id)}회 · 맵 ${m.map} · ${(m.desc || '').split('\n')[0]}` }; }) });
    return i < 0 ? null : ids[i];
  },

  // 4급 주령 테스트 전투: OC 고르기 → 무리 고르기
  async pickTestBattle() {
    const keys = Object.keys(DATA.oc);
    const i = await UI.list({ x: 330, y: 120, w: 340, title: '누구로 싸울까?',
      items: keys.map(k => ({ label: DATA.oc[k].name, right: `Lv ${DATA.oc[k].startLevel} · ${DATA.oc[k].difficulty}` })) });
    if (i < 0) return null;
    const isG4 = id => (DATA.troops[id].enemies || []).every(e => DATA.enemies[e] && DATA.enemies[e].grade === '4급');
    const tids = Object.keys(DATA.troops).sort((a, b) => isG4(b) - isG4(a));
    const j = await UI.list({ x: 330, y: 120, w: SCREEN_W - 346, rows: 9, title: '어느 무리와?',
      helpBox: { x: 16, y: 16, w: SCREEN_W - 32, h: 92 },
      items: tids.map(id => {
        const t = DATA.troops[id];
        return { label: (isG4(id) ? '[4급] ' : '') + t.name, right: t.mode && t.mode !== 'normal' ? t.mode : '',
                 desc: `${id}: ${(t.enemies || []).map(e => DATA.enemies[e] ? `${DATA.enemies[e].name}(${DATA.enemies[e].grade})` : e).join(', ')}` };
      }) });
    if (j < 0) return null;
    return { oc: keys[i], troop: tids[j] };
  },

  async runTestBattle({ oc, troop }) {
    const saved = JSON.stringify({ state: Game.state, flags: Flags.snapshot() });
    Game.state.party = [Party.makeMember(oc)];
    const r = await Field.runBattle(troop, { test: true });
    const back = JSON.parse(saved);
    Game.state = back.state;
    Flags.restore(back.flags);
    Field.refreshEvents();
    UI.toast(`테스트 전투 결과: ${['', '승리', '패배', '도주'][r] || r} — 원래 상태로 돌아왔습니다`);
  },

  async expMenu() {
    const amounts = [50, 300, 1000, 5000, 30000];
    const i = await UI.list({ x: 330, y: 120, w: 260, items: amounts.map(n => ({ label: `경험치 +${n}` })), title: '경험치' });
    if (i < 0) return null;
    return Party.giveExp(amounts[i]);
  },

  async growthTable() {
    const keys = Object.keys(DATA.oc);
    const i = await UI.list({ x: 330, y: 120, w: 300, items: keys.map(k => ({ label: DATA.oc[k].name, right: `시작 Lv ${DATA.oc[k].startLevel}` })), title: '누구의 성장 곡선?' });
    if (i < 0) return;
    const id = keys[i], S = DATA.texts.stats;
    const cols = ['hp', 'mp', 'atk', 'mat', 'def', 'mdf', 'spd', 'luk'];
    const levels = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
    // 글자 폭이 제각각이라 칸마다 따로 글을 놓아 줄을 맞춘다
    const p = UI.panel(16, 16, SCREEN_W - 32, SCREEN_H - 32, `${DATA.oc[id].name} — 레벨별 기본 능력치 (장비 제외)   · 아무 키나 누르면 닫힘`, { size: 18, alpha: 1 });
    const heads = ['Lv'].concat(cols.map(k => S[k]), ['누적 경험치']);
    const xs = [24]; for (let c = 1; c < heads.length; c++) xs.push(64 + (c - 1) * 74 + (c === heads.length - 1 ? 44 : 0));
    const put = (c, y, str, color) => p.add(makeText(UI.scene, xs[c] + (c ? 60 : 20), y, String(str), { size: 15, color, origin: [1, 0] }));
    heads.forEach((h, c) => put(c, 64, h, winStyle().nameColor));
    const start = DATA.oc[id].startLevel;
    levels.forEach((lv, r) => {
      const st = Party.baseStats({ id, level: lv });
      const y = 98 + r * 40;
      const col = lv === start ? '#ffd27a' : undefined;
      put(0, y, lv, col);
      cols.forEach((k, c) => put(c + 1, y, st[k], col));
      put(heads.length - 1, y, Party.expFor(lv).toLocaleString(), col);
    });
    await new WaitWin(p).wait();
    p.destroy();
  },

  preview(lines) {
    const first = (lines || []).find(l => l && (l.text || l.say));
    if (!first) return `${(lines || []).length}줄`;
    return `${(lines || []).length}줄 · ${first.say ? first.say + ': ' : ''}${String(first.text || '').slice(0, 40)}`;
  },

  async pickScene() {
    const ids = Object.keys(DATA.script).sort();
    if (!ids.length) { UI.toast('장면이 없습니다'); return null; }
    const items = ids.map(id => ({ label: id, desc: this.preview(DATA.script[id]) }));
    const i = await UI.list({ x: 330, y: 120, w: SCREEN_W - 346, rows: 11, items, title: '장면 ID',
      helpBox: { x: 16, y: 16, w: SCREEN_W - 32, h: 92 } });
    return i < 0 ? null : ids[i];
  },

  flagItems(names) {
    return names.map(n => {
      const v = Flags.get(n);
      const d = (DATA.flags && DATA.flags[n]) || (DATA.memories && DATA.memories[n] && { desc: '기억의 조각: ' + DATA.memories[n].name }) || {};
      const tag = Flags.isPersistent(n) ? ' [영구]' : '';
      const right = v === true ? 'ON' : v === false ? 'off' : String(v);
      return { label: n + tag, right, desc: d.desc || '(data/flags.js 에 설명 없음)',
               color: v === true ? '#9fffb0' : undefined };
    });
  },

  async flagEditor() {
    const names = Flags.allNames().sort((a, b) => {
      const pa = Flags.isPersistent(a), pb = Flags.isPersistent(b);
      return pa === pb ? 0 : pa ? 1 : -1;
    });
    const step = (n, d) => {
      const v = Flags.get(n);
      if (typeof v === 'boolean') Flags.set(n, !v);
      else Flags.set(n, (Number(v) || 0) + d);
    };
    const w = UI.openList({ x: 330, y: 120, w: SCREEN_W - 346, rows: 11, items: this.flagItems(names), title: '플래그·변수',
      helpBox: { x: 16, y: 16, w: SCREEN_W - 32, h: 92 },
      onKey: (k, idx, list) => {
        const deltas = { left: -1, right: 1, pageup: 10, pagedown: -10 };
        if (k in deltas) { step(names[idx], deltas[k]); list.setItems(this.flagItems(names)); return true; }
        return false;
      } });
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0) break;
        const n = names[i];
        const v = Flags.get(n);
        if (typeof v === 'boolean') Flags.set(n, !v);
        else Flags.set(n, v ? 0 : 1);
        w.setItems(this.flagItems(names));
      }
    } finally { w.close(); }
    if (window.Field && Field.scene.isActive()) Field.refreshEvents();
  },

  async warpMenu() {
    const ids = Object.keys(DATA.maps);
    const i = await UI.list({ x: 330, y: 120, w: 400, items: ids.map(id => ({ label: id, right: DATA.maps[id].name, desc: DATA.maps[id].name })),
      title: '맵 이동', helpBox: { x: 16, y: 16, w: SCREEN_W - 32, h: 92 } });
    if (i < 0) return false;
    const map = DATA.maps[ids[i]];
    const pos = map.start || Field.findOpenTile(map);
    Field.warp(ids[i], pos[0], pos[1], 'down', { fade: true });
    return true;
  },

  async giveItems() {
    const ids = Object.keys(DATA.items).concat(Object.keys(DATA.equipment));
    const items = ids.map(id => ({ label: Inv.name(id), right: `×${Inv.count(id)}`, desc: id }));
    const w = UI.openList({ x: 330, y: 120, w: SCREEN_W - 346, rows: 11, items, title: '확인 = 1개 받기',
      helpBox: { x: 16, y: 16, w: SCREEN_W - 32, h: 92 } });
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0) break;
        Inv.add(ids[i], 1);
        w.setItems(ids.map(id => ({ label: Inv.name(id), right: `×${Inv.count(id)}`, desc: id })));
      }
    } finally { w.close(); }
  },

  async partyEdit() {
    const ids = Object.keys(DATA.guests || {});
    const items = () => ids.map(id => ({ label: Party.name(id), right: Party.has(id) ? '파티에 있음' : '', desc: id }));
    const w = UI.openList({ x: 330, y: 120, w: 420, items: items(), title: '확인 = 넣기/빼기' });
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0) break;
        if (Party.has(ids[i])) Party.leave(ids[i]); else Party.join(ids[i]);
        w.setItems(items());
      }
    } finally { w.close(); }
    if (window.Field) Field.refreshEvents();
  },

  async levelEdit() {
    const party = Game.state.party;
    const items = () => party.map(m => ({ label: Party.name(m.id), right: `Lv ${m.level}`,
      enabled: Party.isOC(m.id), desc: Party.isOC(m.id) ? '←→ 1씩, PageUp/Down 10씩' : '게스트는 레벨 고정' }));
    await UI.list({ x: 330, y: 120, w: 420, items: items(), title: '레벨',
      helpBox: { x: 16, y: 16, w: SCREEN_W - 32, h: 92 },
      onKey: (k, idx, list) => {
        const d = { left: -1, right: 1, pageup: 10, pagedown: -10 }[k];
        const m = party[idx];
        if (d === undefined || !Party.isOC(m.id)) return false;
        m.level = Math.max(1, Math.min(DATA.config.maxLevel, m.level + d));
        m.exp = Party.expFor(m.level);
        const st = Party.stats(m); m.hp = st.hp; m.mp = st.mp;
        list.setItems(items());
        return true;
      } });
  },
};
