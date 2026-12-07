// 지금 진행 중인 게임의 상태 (위치, 파티, 소지품, 돈, 플레이 시간)
const Game = {
  state: null,

  newGame(ocKey) {
    const cfg = DATA.config;
    Flags.resetSession();
    this.state = {
      version: 1,
      oc: ocKey,
      mapId: cfg.startMap,
      x: cfg.startPos[0], y: cfg.startPos[1], dir: cfg.startDir || 'down',
      party: [Party.makeMember(ocKey)],
      inventory: Object.assign({}, cfg.startItems || {}),
      yen: cfg.startYen || 0,
      playtime: 0,
    };
    // 시작 장비는 소지품이 아니라 바로 장착
    const oc = DATA.oc[ocKey];
    Flags.set('선택OC', oc.id);
  },

  // 지금 고른 OC 정보
  oc() { return this.state ? DATA.oc[this.state.oc] : null; },
  leader() { return this.state ? this.state.party[0] : null; },
  ocName() { const o = this.oc(); return o ? o.name : '주인공'; },

  formatTime(sec) {
    sec = Math.floor(sec || 0);
    const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  },
};

// 문구 안의 {이름} 을 바꿔 넣는다. {주인공} = 고른 OC 이름, 그 밖엔 플래그/변수 값
function fillText(text, extra) {
  return String(text).replace(/\{([^{}]+)\}/g, (m, key) => {
    if (extra && key in extra) return extra[key];
    if (key === '주인공') return Game.ocName();
    if (key === '엔') return Game.state ? Game.state.yen : 0;
    const v = Cond.value(key);
    return v === true ? '예' : v === false ? '아니오' : v;
  });
}

// 파티: OC(성장형)와 게스트(고정형)
const Party = {
  def(id) { return (DATA.oc && DATA.oc[id]) || (DATA.guests && DATA.guests[id]) || null; },
  isOC(id) { return !!(DATA.oc && DATA.oc[id]); },
  name(id) { const d = this.def(id); return d ? d.name : id; },

  expFor(level) {
    const e = DATA.config.exp || { base: 30, power: 2.2 };
    return Math.round(e.base * Math.pow(Math.max(0, level - 1), e.power));
  },

  makeMember(id) {
    const d = this.def(id);
    if (!d) { Loader.warn(`캐릭터 "${id}" 가 data/characters 에 없습니다`); return null; }
    const level = d.level || d.startLevel || 1;
    const m = { id, level, exp: this.expFor(level), focus: 0,
                equip: Object.assign({ weapon: null, armor: null, accessory: null }, d.startEquip || {}) };
    const st = this.stats(m);
    m.hp = st.hp; m.mp = st.mp;
    return m;
  },

  // 장비 빼고 기본 능력치
  baseStats(m) {
    const d = this.def(m.id);
    if (d.stats) return Object.assign({}, d.stats);
    const out = {};
    const t = (Math.min(m.level, DATA.config.maxLevel) - 1) / (DATA.config.maxLevel - 1);
    for (const k in d.growth) {
      const [a, b, curve] = d.growth[k];
      out[k] = Math.round(a + (b - a) * Math.pow(t, curve || 1));
    }
    return out;
  },

  // 장비 포함 능력치
  stats(m) {
    const s = this.baseStats(m);
    for (const slot in m.equip) {
      const e = m.equip[slot] && DATA.equipment[m.equip[slot]];
      if (!e || !e.stats) continue;
      for (const k in e.stats) s[k] = (s[k] || 0) + e.stats[k];
    }
    return s;
  },

  skills(m) {
    const d = this.def(m.id);
    if (d.skills) return d.skills.slice();
    return (d.learn || []).filter(([lv]) => m.level >= lv).map(([, id]) => id);
  },

  find(id) { return Game.state ? Game.state.party.find(m => m.id === id) : null; },
  has(id) { return !!this.find(id); },

  join(id) {
    if (this.has(id)) return false;
    if (Game.state.party.length >= DATA.config.partyMax) { UI.toast(DATA.texts.partyFull); return false; }
    const m = this.makeMember(id);
    if (!m) return false;
    Game.state.party.push(m);
    return true;
  },

  leave(id) {
    const i = Game.state.party.findIndex(m => m.id === id);
    if (i <= 0) return false;  // 0번(고른 OC)은 빠지지 않음
    Game.state.party.splice(i, 1);
    return true;
  },

  healAll() {
    Game.state.party.forEach(m => { const s = this.stats(m); m.hp = s.hp; m.mp = s.mp; });
  },
};

// 소지품 (소모품·중요 아이템·장비를 한 주머니에)
const Inv = {
  info(id) { return (DATA.items && DATA.items[id]) || (DATA.equipment && DATA.equipment[id]) || null; },
  isEquip(id) { return !!(DATA.equipment && DATA.equipment[id]); },
  name(id) { const i = this.info(id); return i ? i.name : id; },
  count(id) { return (Game.state && Game.state.inventory[id]) || 0; },

  add(id, n = 1) {
    if (!this.info(id)) { Loader.warn(`아이템 "${id}" 가 data/items.js 나 equipment.js 에 없습니다`); return; }
    const inv = Game.state.inventory;
    inv[id] = Math.max(0, (inv[id] || 0) + n);
    if (inv[id] === 0) delete inv[id];
  },

  list(filter) {
    return Object.keys(Game.state.inventory).filter(id => this.info(id) && (!filter || filter(id, this.info(id))));
  },

  addYen(n) { Game.state.yen = Math.max(0, Game.state.yen + n); },
};
