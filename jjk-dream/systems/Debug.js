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
      { label: '닫기', desc: '' },
    ];
    const w = UI.openList({ x: 16, y: 120, w: 300, items, title: '디버그',
      helpBox: { x: 16, y: 16, w: SCREEN_W - 32, h: 92 } });
    let playId = null;
    try {
      while (true) {
        const i = await w.choose();
        if (i < 0 || i === 7) break;
        if (i === 0) { playId = await this.pickScene(); if (playId) break; }
        if (i === 1) await this.flagEditor();
        if (i === 2) { if (await this.warpMenu()) break; }
        if (i === 3) { Party.healAll(); Inv.addYen(1000); UI.toast('회복 + 1000엔'); }
        if (i === 4) await this.giveItems();
        if (i === 5) await this.partyEdit();
        if (i === 6) await this.levelEdit();
      }
    } finally {
      w.close();
      this.open = false;
    }
    if (playId) ScriptPlayer.play(playId);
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
