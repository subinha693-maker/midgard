// 세이브: 슬롯 3개 + 자동 저장 1개.
//  · 스테이지 사이(스테이지를 끝냈을 때)에는 자동 저장
//  · 스테이지 도중에는 "체크포인트"만 저장됨 (체크포인트 칸을 밟으면 자동 저장에 기록,
//    일시정지 메뉴의 "저장"은 마지막 체크포인트를 슬롯에 옮겨 적음)
const Save = {
  PREFIX: 'reke2_save_',
  AUTO: 'reke2_save_auto',

  keys() { return [this.AUTO, this.PREFIX + 1, this.PREFIX + 2, this.PREFIX + 3, Flags.PERSIST_KEY, Settings.KEY]; },
  key(slot) { return slot === 'auto' ? this.AUTO : this.PREFIX + slot; },

  // 저장할 내용 만들기. cp = 체크포인트 (스테이지 도중이면)
  build(cp) {
    const s = Game.state;
    s.flags = Flags.snapshot();
    const stageName = cp ? (DATA.stages[cp.stageId] || {}).name : (s.stageId ? (DATA.stages[s.stageId] || {}).name : '');
    return {
      header: {
        version: GAME_VERSION, savedAt: Date.now(),
        chapter: s.chapter, stage: stageName || '', where: cp ? (cp.label || '체크포인트') : '스테이지 사이',
        playMs: s.playMs + (Game.run ? Game.runElapsed() : 0),
      },
      state: JSON.parse(JSON.stringify(s)),
      checkpoint: cp ? JSON.parse(JSON.stringify(cp)) : null,
    };
  },

  write(slot, cp) {
    try { Store.set(this.key(slot), JSON.stringify(this.build(cp))); return true; }
    catch (e) { console.warn('저장 실패', e); return false; }
  },

  read(slot) {
    try {
      const raw = Store.get(this.key(slot));
      if (!raw) return null;
      return this.migrate(JSON.parse(raw));
    } catch (e) { return null; }
  },

  // 예전 세이브를 지금 구조로. 버전을 올릴 때 여기에 변환을 추가
  migrate(d) {
    if (!d || !d.state) return null;
    let v = d.state.version || 1;
    // 1 → 2: 스테이지가 여러 맵으로 나뉨. 예전 체크포인트에는 맵 이름과 새 기록 칸이 없음 → 채워 넣음
    if (v === 1) {
      d.state.items = d.state.items || {};
      d.state.bestRank = d.state.bestRank || {};
      d.state.cleared = d.state.cleared || {};
      const fix = cp => {
        if (!cp) return;
        if (!cp.mapId && DATA.stages[cp.stageId]) cp.mapId = DATA.stages[cp.stageId].map;
        if (cp.run) Object.assign(cp.run, Object.assign({ maps: {}, timers: [], fired: {}, doors: {}, roomSeen: {}, scatters: 0, alertAll: null }, cp.run));
        if (cp.state) cp.state.version = 2;
      };
      fix(d.checkpoint); if (d.checkpoint) fix(d.checkpoint.start);
      v = 2;
    }
    d.state.version = v;
    if (d.header) d.header.version = v;
    return d;
  },

  list() { return ['auto', 1, 2, 3].map(slot => ({ slot, data: this.read(slot) })); },
  latest() {
    return this.list().filter(x => x.data).sort((a, b) => b.data.header.savedAt - a.data.header.savedAt)[0] || null;
  },

  // 불러온 세이브를 게임 상태로
  apply(d) {
    Game.state = JSON.parse(JSON.stringify(d.state));
    Flags.restore(Game.state.flags || {});
    Game.run = null;
    Cooldown.reset();
  },

  label(d) {
    if (!d) return '— 비어 있음 —';
    const h = d.header, t = new Date(h.savedAt);
    const pad = n => String(n).padStart(2, '0');
    return `${h.chapter}장 ${h.stage || ''}  ${h.where}   ${t.getMonth() + 1}/${t.getDate()} ${pad(t.getHours())}:${pad(t.getMinutes())}`;
  },
};
