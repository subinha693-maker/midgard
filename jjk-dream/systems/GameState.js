// 지금 진행 중인 게임의 상태 (위치, 파티, 소지품, 돈, 플레이 시간)
const Game = {
  state: null,

  newGame(ocKey) {
    const cfg = DATA.config;
    Flags.resetSession();
    this.state = {
      version: 2,   // 세이브 구조 버전 (바뀌면 SaveManager.migrate 에 변환 추가)
      oc: ocKey,
      mapId: cfg.startMap,
      x: cfg.startPos[0], y: cfg.startPos[1], dir: cfg.startDir || 'down',
      party: [Party.makeMember(ocKey)],
      inventory: Object.assign({}, cfg.startItems || {}),
      yen: cfg.startYen || 0,
      playtime: 0,
    };
    const oc = DATA.oc[ocKey];
    Flags.set('선택OC', oc.id);   // 1 사츠키, 2 요루, 3 사키, 4 히로, 5 메구미 (data/actors/oc.js 의 id)
    // OC 의 startFlags: 그 배역으로 시작할 때 미리 켜 둘 변수 (4장 메구미: 장 4 등)
    for (const [k, v] of Object.entries(oc.startFlags || {})) Flags.set(k, v);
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
    // 성별 호칭: {형누나} {오빠언니} 등 — data/config/game_config.js 의 honorifics
    const hon = DATA.config.honorifics && DATA.config.honorifics[key];
    if (hon) { const oc = Game.oc && Game.oc(); return oc && oc.gender === '여' ? hon[1] : hon[0]; }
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
    if (!d) { Loader.warn(`캐릭터 "${id}" 가 data/actors 에 없습니다`); return null; }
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
    const out = {};
    if (d.stats) Object.assign(out, d.stats);
    const t = d.stats ? 0 : (Math.min(m.level, DATA.config.maxLevel) - 1) / (DATA.config.maxLevel - 1);
    for (const k in (d.stats ? {} : d.growth)) {
      const [a, b, curve] = d.growth[k];
      out[k] = Math.round(a + (b - a) * Math.pow(t, curve || 1));
    }
    // 수련으로 영구히 오른 만큼
    for (const k in m.bonus || {}) out[k] = (out[k] || 0) + m.bonus[k];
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

  // OC가 배우는 스킬 [[레벨, 스킬ID], …] — data/skills.js 의 learn: { ocId: 레벨 }
  learnList(id) {
    const out = [];
    for (const [sid, sk] of Object.entries(DATA.skills || {})) {
      if (sk.learn && sk.learn[id] !== undefined) out.push([sk.learn[id], sid]);
    }
    const d = this.def(id);
    for (const e of (d && d.learn) || []) out.push(e);    // 예전 형식 (oc.js 의 learn) 도 받아 줌
    return out.sort((a, b) => a[0] - b[0]);
  },

  // 배운 스킬 + 대사 장면의 { learn: "스킬ID" } 로 따로 익힌 것 (m.extra — 없는 옛 세이브도 그대로 읽힘)
  skills(m) {
    const d = this.def(m.id);
    const base = d.skills ? d.skills.slice() : this.learnList(m.id).filter(([lv]) => m.level >= lv).map(([, id]) => id);
    for (const id of m.extra || []) if (!base.includes(id)) base.push(id);
    return base;
  },

  // 파티 최대 인원: data/config 의 partyMax, partyMaxIf 중 조건이 맞는 첫 것이 우선 (4장: 5명)
  max() {
    const cfg = DATA.config;
    const hit = (cfg.partyMaxIf || []).find(x => Cond.test(x.if));
    return hit ? hit.max : cfg.partyMax;
  },

  find(id) { return Game.state ? Game.state.party.find(m => m.id === id) : null; },
  has(id) { return !!this.find(id); },

  join(id) {
    if (this.has(id)) return false;
    if (Game.state.party.length >= this.max()) { UI.toast(DATA.texts.partyFull); return false; }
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

  // ── 경험치 · 레벨업 ──
  // 경험치를 더하고 무엇이 바뀌었는지 돌려준다. 게스트(고정 능력치)는 null
  gainExp(m, n) {
    if (!m || !this.isOC(m.id) || !(n > 0)) return null;
    const max = DATA.config.maxLevel;
    const from = m.level;
    const before = this.baseStats(m);
    m.exp += Math.floor(n);
    while (m.level < max && m.exp >= this.expFor(m.level + 1)) m.level++;
    if (m.level >= max) m.exp = Math.min(m.exp, this.expFor(max));
    if (m.level === from) return { member: m, gained: n, from, to: from, skills: [], diff: {} };
    const after = this.baseStats(m);
    const diff = {};
    for (const k in after) diff[k] = after[k] - (before[k] || 0);
    // 최대치가 오른 만큼 지금 체력·주력도 채워 준다
    m.hp += Math.max(0, diff.hp || 0); m.mp += Math.max(0, diff.mp || 0);
    const st = this.stats(m); m.hp = Math.min(m.hp, st.hp); m.mp = Math.min(m.mp, st.mp);
    const skills = this.learnList(m.id).filter(([lv]) => lv > from && lv <= m.level).map(([, id]) => id);
    return { member: m, gained: n, from, to: m.level, skills, diff };
  },

  // who: "all"(기본) | "주인공" | 캐릭터 id → 결과 목록
  giveExp(n, who = 'all') {
    if (!Game.state) return [];
    let list = Game.state.party;
    if (who === '주인공' || who === 'leader') list = [list[0]];
    else if (who !== 'all') list = list.filter(m => m.id === who);
    return list.map(m => this.gainExp(m, n)).filter(Boolean);
  },

  // 레벨업 알림 (대화창). 결과 목록을 받아 차례로 보여 준다
  async announce(results, opt = {}) {
    const T = DATA.texts, S = T.stats;
    for (const r of results) {
      if (r.to === r.from) continue;
      const name = this.name(r.member.id);
      const diffs = ['hp', 'mp', 'atk', 'mat', 'def', 'mdf', 'spd', 'luk']
        .filter(k => r.diff[k]).map(k => `${S[k]} +${r.diff[k]}`);
      let text = fillText(T.levelUp, { name, lv: r.to });
      if (diffs.length) text += '\n' + diffs.slice(0, 4).join('   ') + (diffs.length > 4 ? '\n' + diffs.slice(4).join('   ') : '');
      await UI.say({ text });
      for (const id of r.skills) {
        const sk = DATA.skills[id];
        await UI.say({ text: fillText(T.learnedSkill, { name, skill: sk ? sk.name : id }) });
      }
    }
    if (!opt.keepOpen) UI.msg.hide();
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
