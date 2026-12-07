// 저장/불러오기 (localStorage, 슬롯 3개)
const Save = {
  key(i) { return 'yumeno_dream_save_' + i; },
  LAST: 'yumeno_dream_last_slot',

  read(i) {
    try { return JSON.parse(localStorage.getItem(this.key(i))); } catch (e) { return null; }
  },
  exists(i) { return !!this.read(i); },
  any() { for (let i = 1; i <= DATA.config.saveSlots; i++) if (this.exists(i)) return true; return false; },
  lastSlot() { try { return Number(localStorage.getItem(this.LAST)) || 0; } catch (e) { return 0; } },

  save(i) {
    const st = Game.state;
    const map = DATA.maps[st.mapId];
    const leader = Game.leader();
    const data = {
      header: {
        ocName: Game.ocName(),
        level: leader ? leader.level : 1,
        mapName: map ? map.name : st.mapId,
        playtime: st.playtime,
        savedAt: Date.now(),
        loop: Flags.get('회차'),
      },
      state: JSON.parse(JSON.stringify(st)),
      flags: Flags.snapshot(),
    };
    try {
      localStorage.setItem(this.key(i), JSON.stringify(data));
      localStorage.setItem(this.LAST, String(i));
      return true;
    } catch (e) {
      Loader.warn('저장 실패: ' + e.message);
      return false;
    }
  },

  load(i) {
    const d = this.read(i);
    if (!d) return false;
    Game.state = d.state;
    Flags.restore(d.flags);
    try { localStorage.setItem(this.LAST, String(i)); } catch (e) {}
    return true;
  },

  label(i) {
    const d = this.read(i);
    if (!d) return `${i}. ${DATA.texts.emptySlot}`;
    const h = d.header;
    const date = new Date(h.savedAt);
    const ds = `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    return `${i}. ${h.ocName} Lv${h.level}  ${h.mapName}  ${Game.formatTime(h.playtime)}  (${ds})`;
  },

  // 디버그: 새로고침해도 이어서 (sessionStorage)
  RESUME: 'yumeno_dream_debug_resume',
  stashForReload() {
    if (!Game.state) return;
    sessionStorage.setItem(this.RESUME, JSON.stringify({ state: Game.state, flags: Flags.snapshot() }));
  },
  takeReloadStash() {
    const raw = sessionStorage.getItem(this.RESUME);
    sessionStorage.removeItem(this.RESUME);
    if (!raw) return false;
    try { const d = JSON.parse(raw); Game.state = d.state; Flags.restore(d.flags); return true; }
    catch (e) { return false; }
  },
};
