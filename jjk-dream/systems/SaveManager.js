// 저장/불러오기 (슬롯 3개) — 실제 보관은 systems/Store.js (브라우저 + 계정 저장)
const Save = {
  key(i) { return 'yumeno_dream_save_' + i; },
  LAST: 'yumeno_dream_last_slot',

  read(i) {
    try { return JSON.parse(Store.get(this.key(i))); } catch (e) { return null; }
  },
  exists(i) { return !!this.read(i); },
  any() { for (let i = 1; i <= DATA.config.saveSlots; i++) if (this.exists(i)) return true; return false; },
  lastSlot() { return Number(Store.get(this.LAST)) || 0; },
  keys() { const ks = [this.LAST, Flags.PERSIST_KEY]; for (let i = 1; i <= DATA.config.saveSlots; i++) ks.push(this.key(i)); return ks; },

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
      };
    try {
      data.state = JSON.parse(JSON.stringify(st));
      data.flags = Flags.snapshot();
      Store.set(this.key(i), JSON.stringify(data));
      Store.set(this.LAST, String(i));
      return true;
    } catch (e) {
      Loader.warn('저장 실패: ' + e.message);
      return false;
    }
  },

  // 옛 세이브 변환 (저장 칸·키 이름은 그대로 — 예전에 남긴 기록이 사라지지 않게)
  //  v1 → v2 (2장 추가)
  //   · '장' 변수가 생김 (1장_클리어 세이브는 다음에 잘 때 2장 오프닝이 나온다)
  //   · 1장 때 메인 임무에서 후퇴·패배하면 공백기가 꺼진 채로 남던 버그 복구
  migrate(d) {
    if (!d || !d.state) return d;
    const st = d.state, f = d.flags = d.flags || {};
    if (!st.version || st.version < 2) {
      const main = Number(f['메인진행']) || 0;
      if (main >= 1 && !f['임무중'] && !st.mission && !f['공백기'] && !f['1장_클리어']) {
        f['공백기'] = true;
        f['공백기_일수'] = Math.max(1, Number(f['공백기_일수']) || 0);
      }
      if (!('장' in f)) f['장'] = 1;
      st.version = 2;
    }
    return d;
  },

  load(i) {
    const d = this.migrate(this.read(i));
    if (!d) return false;
    Game.state = d.state;
    Flags.restore(d.flags);
    Store.set(this.LAST, String(i));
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
    try { const d = this.migrate(JSON.parse(raw)); Game.state = d.state; Flags.restore(d.flags); return true; }
    catch (e) { return false; }
  },
};
