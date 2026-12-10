// 전투 규칙 (그림 없이 계산만).
// BattleScene 이 이 클래스를 부르고, 계산하면서 쌓인 기록(log)을 차례로 화면에 보여 준다.
// 수치·공식: data/config/battle_config.js   상태: data/states.js   스킬: data/skills.js   적: data/enemies.js

// ── 문자열 공식 계산 ("a.atk * 2 - b.def") ──
const Formula = {
  cache: {},
  eval(src, a, b) {
    src = String(src);
    if (!this.cache[src]) {
      try { this.cache[src] = new Function('a', 'b', 'Math', `return (${src});`); }
      catch (e) { Loader.warn(`공식 "${src}" 을(를) 읽을 수 없습니다: ${e.message}`); this.cache[src] = () => 0; }
    }
    try { const v = this.cache[src](a, b, Math); return Number.isFinite(v) ? v : 0; }
    catch (e) { Loader.warn(`공식 "${src}" 계산 오류: ${e.message}`); return 0; }
  },
};

const OFFENSIVE = { enemy: true, enemies: true };

// ── 전투에 나온 한 명 ──
class Battler {
  constructor(battle, side, index, src) {
    this.battle = battle;
    this.side = side;            // 'ally' | 'enemy'
    this.index = index;
    if (side === 'ally') {
      this.member = src;
      this.id = src.id;
      this.def = Party.def(src.id);
      this.name = this.def.name;
      this.level = src.level;
      this.hp = src.hp; this.mp = src.mp;
      this.focus = DATA.battleConfig.focus.keepAfterBattle ? (src.focus || 0) : 0;
    } else {
      this.id = src.id;
      this.def = DATA.enemies[src.id];
      this.name = this.def.name + (src.suffix || '');
      this.level = this.def.level || 1;
      this.hp = this.def.stats.hp; this.mp = this.def.stats.mp || 0;
      this.focus = 0;
    }
    this.gauge = 0;
    this.states = [];            // { id, turns, fresh }
    this.cooldowns = {};         // 스킬ID → 남은 자기 행동 수
    this.cdFresh = {};
    this.used = {};              // 스킬ID → 이번 전투에서 쓴 횟수
    this.actions = 0;            // 자기 행동 횟수
    this.flags = {};
    this.muonStacks = 0;
    this.shikuStore = 0;
    this.statMult = {};          // 전투 기믹이 거는 능력치 배율 (시계 주령의 방어 깎기 등)
  }

  get isAlly() { return this.side === 'ally'; }
  get alive() { return this.hp > 0; }
  base() { return this.isAlly ? Party.stats(this.member) : Object.assign({}, this.def.stats); }
  get mhp() { return this.base().hp; }
  get mmp() { return this.base().mp || 0; }

  stateDef(s) { return DATA.states[s.id] || {}; }
  has(id) { return this.states.some(s => s.id === id); }
  state(id) { return this.states.find(s => s.id === id); }
  defs() { return this.states.map(s => this.stateDef(s)); }

  stat(k) {
    let v = this.base()[k] || 0;
    for (const d of this.defs()) if (d.stats && d.stats[k]) v *= d.stats[k];
    if (this.statMult[k]) v *= this.statMult[k];
    return v;
  }
  sum(field) { return this.defs().reduce((a, d) => a + (d[field] || 0), 0); }
  chargeMult() { return this.defs().reduce((a, d) => a * (d.charge || 1), 1); }

  // 공식에 넘기는 값
  view() {
    const b = this.base(), o = {};
    for (const k of ['atk', 'mat', 'def', 'mdf', 'spd', 'luk']) o[k] = this.stat(k);
    return Object.assign(o, { level: this.level, hp: this.hp, mhp: b.hp, mp: this.mp, mmp: b.mp || 0, focus: this.focus });
  }

  skillIds() {
    if (this.isAlly) return Party.skills(this.member).concat(this.battle.grantedSkills(this));
    return (this.def.skills || []).map(s => s.id);
  }
  passive(field) {
    for (const id of this.skillIds()) {
      const s = DATA.skills[id];
      if (s && s.type === '패시브' && s.passive && s.passive[field] !== undefined) return s.passive;
    }
    return null;
  }
}

// ── 전투 하나 ──
class Battle {
  constructor(troop, opt = {}) {
    const cfg = DATA.battleConfig;
    this.cfg = cfg;
    this.opt = opt;
    this.troop = typeof troop === 'string' ? (DATA.troops[troop] || null) : { name: '적', enemies: troop };
    if (!this.troop) { Loader.warn(`적 무리 "${troop}" 가 data/troops.js 에 없습니다`); this.troop = { name: '?', enemies: [] }; }
    this.log = [];
    this.weather = null;          // { id, turns, caster, fresh }
    this.result = 0;
    this.current = null;
    this.leaderTurns = 0;         // 파티 1번 행동 수
    this.enemyTurns = 0;          // 적 대장(살아 있는 첫 적) 행동 수
    this.rounds = 0;              // 모두가 한 번씩 행동하면 1라운드
    this.roundActed = new Set();

    // 출전 멤버와 대기 멤버 (battleConfig.bench) — 파티가 3명 이하면 지금까지와 같다
    const party = Game.state.party.slice();
    const bc = cfg.bench || {};
    const max = Math.max(3, bc.activeMax || 3);
    let rest = party.slice(1);
    // 단계별 교대(mode "phase"): 무리의 benchShift 만큼 1번 뒤 멤버를 돌려서 출전
    if (bc.mode === 'phase' && this.troop.benchShift && rest.length > max - 1) {
      const n = this.troop.benchShift % rest.length;
      rest = rest.slice(n).concat(rest.slice(0, n));
    }
    const active = [party[0]].concat(rest.slice(0, max - 1)).filter(Boolean);
    this.bench = rest.slice(max - 1);
    this.allies = active.map((m, i) => new Battler(this, 'ally', i, m));
    this.start = this.allies.map(b => ({ b, hp: b.hp, mp: b.mp }));   // 시계 주령의 '불러오기' 때 되돌릴 값
    this.firedEvents = new Set();
    const ids = (this.troop.enemies || []).filter(id => {
      if (!DATA.enemies[id]) { Loader.warn(`적 "${id}" 가 data/enemies.js 에 없습니다`); return false; }
      return true;
    });
    const counts = {}, seen = {};
    ids.forEach(id => counts[id] = (counts[id] || 0) + 1);
    this.enemies = ids.map((id, i) => {
      seen[id] = (seen[id] || 0) + 1;
      const suffix = counts[id] > 1 ? ' ' + 'ABCDEFGH'[seen[id] - 1] : '';
      return new Battler(this, 'enemy', i, { id, suffix });
    });
    const [g0, g1] = cfg.gauge.start;
    for (const b of this.all()) b.gauge = g0 + Math.random() * (g1 - g0);
    // 심볼 인카운터: 뒤를 잡으면 선제(아군 게이지 +), 뒤를 잡히면 기습(적 게이지 +)
    const adv = cfg.advantage || { gauge: 50 };
    if (opt.advantage === 'ally') for (const b of this.allies) b.gauge = Math.min(cfg.gauge.max, b.gauge + adv.gauge);
    if (opt.advantage === 'enemy') for (const b of this.enemies) b.gauge = Math.min(cfg.gauge.max, b.gauge + adv.gauge);
    this.clockInit();
  }

  // 버티기/지는 전투의 턴 세기 — 무리의 countBy: "round"(기본) | "leader" | "enemy"
  turnCount() {
    const by = this.troop.countBy || 'round';
    if (by === 'leader') return this.leaderTurns;
    if (by === 'enemy') return this.enemyTurns;
    return this.rounds;
  }

  // 무리의 grantSkills: 이 전투에서만 생기는 스킬 [{ who: OCid, id: 스킬ID, fromRound: N }]
  //   who: "leader" = 파티 1번 / enemyHpBelow: 적(살아 있는 첫 적) 체력이 그 % 아래일 때부터
  grantedSkills(b) {
    return (this.troop.grantSkills || []).filter(g => this.grantOpen(g, b)).map(g => g.id);
  }
  grantOpen(g, b) {
    if (!(g.who === b.id || (g.who === 'leader' && b === this.allies[0]))) return false;
    if (this.rounds < (g.fromRound || 0)) return false;
    if (g.enemyHpBelow !== undefined) {
      const e = this.enemies.find(x => x.alive);
      if (!e || e.hp > e.mhp * g.enemyHpBelow / 100) return false;
    }
    return true;
  }

  all() { return this.allies.concat(this.enemies); }
  alive() { return this.all().filter(b => b.alive); }
  friends(b) { return (b.isAlly ? this.allies : this.enemies).filter(x => x.alive); }
  foes(b) { return (b.isAlly ? this.enemies : this.allies).filter(x => x.alive); }
  push(step) { this.log.push(step); }
  takeLog() { const l = this.log; this.log = []; return l; }

  // ═════════ 행동게이지 ═════════
  rate(b, spd, charge) {
    return Math.max(0.0001, (spd ?? b.stat('spd')) * this.cfg.gauge.perTick * (charge ?? b.chargeMult()));
  }

  // 동점 정리: 게이지 높은 쪽 → tieBreak 순서 → 먼저 등록된 쪽
  order(list, gaugeOf, spdOf) {
    const tb = this.cfg.gauge.tieBreak || [];
    return list.slice().sort((x, y) => {
      const d = gaugeOf(y) - gaugeOf(x);
      if (Math.abs(d) > 1e-9) return d;
      for (const t of tb) {
        if (t === 'speed') { const s = spdOf(y) - spdOf(x); if (s) return s; }
        if (t === 'ally') { const a = (y.b || y).isAlly - (x.b || x).isAlly; if (a) return a; }
      }
      return this.all().indexOf(x.b || x) - this.all().indexOf(y.b || y);
    });
  }

  // 시간을 흘려 누군가 max 에 닿게 하고, 행동할 한 명을 돌려줌 (틱 단위)
  advance() {
    const max = this.cfg.gauge.max;
    const list = this.alive();
    if (!list.length) return null;
    let t = Infinity;
    for (const b of list) t = Math.min(t, b.gauge >= max ? 0 : Math.ceil((max - b.gauge) / this.rate(b)));
    if (t > 0) for (const b of list) b.gauge += this.rate(b) * t;
    const ready = list.filter(b => b.gauge >= max - 1e-9);
    return this.order(ready, b => b.gauge, b => b.stat('spd'))[0];
  }

  // ═════════ 조건 ═════════
  // "self:hidden"  "target:curse"  "weather:rain"  "hp<50%"  "target hp<=30%"  "turn>=3"  "once"  "ally<2"  (&& 로 묶기)
  cond(expr, self, target, skillId) {
    if (!expr) return true;
    return String(expr).split('&&').every(part => {
      const p = part.trim();
      let m;
      if ((m = /^self:(\w+)$/.exec(p))) return self.has(m[1]);
      if ((m = /^target:(\w+)$/.exec(p))) return !!target && target.has(m[1]);
      if ((m = /^weather:(\w+)$/.exec(p))) return !!this.weather && this.weather.id === m[1];
      if ((m = /^hp\s*(<=|>=|<|>)\s*(\d+)%$/.exec(p))) return this.cmp(self.hp / self.mhp * 100, m[1], +m[2]);
      if ((m = /^target\s*hp\s*(<=|>=|<|>)\s*(\d+)%$/.exec(p))) return !!target && this.cmp(target.hp / target.mhp * 100, m[1], +m[2]);
      if ((m = /^turn\s*(<=|>=|<|>|==)\s*(\d+)$/.exec(p))) return this.cmp(self.actions + 1, m[1], +m[2]);
      if ((m = /^ally\s*(<=|>=|<|>|==)\s*(\d+)$/.exec(p))) return this.cmp(this.friends(self).length, m[1], +m[2]);
      if (p === 'once') return !self.used[skillId];
      Loader.warn(`전투 조건 "${p}" 을(를) 모르겠습니다`);
      return true;
    });
  }
  cmp(a, op, b) { return op === '<' ? a < b : op === '<=' ? a <= b : op === '>' ? a > b : op === '>=' ? a >= b : a === b; }

  // ═════════ 스킬을 쓸 수 있는지 ═════════
  usable(b, sid) {
    const s = DATA.skills[sid];
    if (!s) return { ok: false, why: '없는 스킬' };
    if (s.type === '패시브') return { ok: false, why: '패시브' };
    if (s.sealed) return { ok: false, why: '봉인', sealed: true };   // 목록에는 보이지만 쓰지 않음 (고르면 한 줄)
    if (sid !== 'attack' && !b.skillIds().includes(sid)) return { ok: false, why: '모르는 스킬' };
    const c = s.cost || {};
    const dom = this.cfg.domain || {};
    for (const d of b.defs()) if (d.seal && d.seal.includes(s.type)) return { ok: false, why: '봉인됨' };
    if (b.cooldowns[sid] > 0) return { ok: false, why: `대기 ${b.cooldowns[sid]}` };
    const per = s.perBattle ?? (s.type === '영역' ? dom.perBattle : undefined);
    if (per !== undefined && (b.used[sid] || 0) >= per) return { ok: false, why: '전투당 1회' };
    if (s.type === '영역' && this.domainOwner) return { ok: false, why: '영역 전개 중' };
    if (c.mp === 'all' ? b.mp <= 0 : (c.mp || 0) > b.mp) return { ok: false, why: '주력 부족' };
    if ((c.focus || 0) > b.focus) return { ok: false, why: '집중 부족' };
    if (c.hpPct && b.hp <= Math.ceil(b.mhp * c.hpPct / 100)) return { ok: false, why: '체력 부족' };
    if (s.require && !this.cond(s.require, b, null, sid)) return { ok: false, why: '조건' };
    return { ok: true };
  }

  // 고를 수 있는 대상
  targetable(b, s) {
    const t = s.target || 'enemy';
    if (t === 'self') return [b];
    if (t === 'ally' || t === 'allies') return this.friends(b);
    let list = this.foes(b).filter(x => !x.defs().some(d => d.untargetable));
    const taunt = list.filter(x => x.defs().some(d => d.taunt));
    if (taunt.length) list = taunt;
    return list;
  }

  // ═════════ 턴 시작 / 끝 ═════════
  beginTurn(b) {
    this.current = b;
    // "다음 내 턴까지" 상태 풀기
    b.states = b.states.filter(s => {
      if (b.stateDef(s).until === 'nextTurn') { this.push({ k: 'state', target: b, text: `${b.stateDef(s).name} 풀림`, color: '#aaaaaa' }); return false; }
      return true;
    });
    // 매 턴 체력 감소
    for (const s of b.states.slice()) {
      const d = b.stateDef(s);
      if (!d.dotPct || !b.alive) continue;
      let dmg = Math.max(1, Math.round(b.mhp * d.dotPct / 100));
      if (this.finisherLocked(b, null, null) && b.hp - dmg < 1) dmg = Math.max(0, b.hp - 1);
      b.hp = Math.max(0, b.hp - dmg);
      this.push({ k: 'dmg', target: b, value: dmg, text: d.name, hp: b.hp });
      if (!b.alive) { this.ko(b); return { skip: true }; }
    }
    // 날씨 회복
    const w = this.weather && DATA.weathers[this.weather.id];
    if (w && w.healPct && this.weather.caster.side === b.side && b.hp < b.mhp) {
      const v = Math.min(b.mhp - b.hp, Math.max(1, Math.round(b.mhp * w.healPct / 100)));
      b.hp += v;
      this.push({ k: 'dmg', target: b, value: v, heal: true, text: w.name, hp: b.hp });
    }
    // 행동 불가
    for (const d of b.defs()) {
      if (d.skip) { this.push({ k: 'msg', text: `${b.name}: ${d.name} — 움직일 수 없다!` }); return { skip: true }; }
    }
    for (const d of b.defs()) {
      if (d.skipChance && Math.random() < d.skipChance) { this.push({ k: 'msg', text: `${b.name}: ${d.name} — 몸이 굳어 움직이지 못했다!` }); return { skip: true }; }
    }
    for (const d of b.defs()) {
      if (d.confuseChance && Math.random() < d.confuseChance) { this.push({ k: 'msg', text: `${b.name}: ${d.name} — 정신이 흐려졌다!` }); return { confused: true }; }
    }
    return {};
  }

  endTurn(b) {
    b.gauge = this.cfg.gauge.afterAction;
    b.actions++;
    if (b === this.allies[0]) this.leaderTurns++;
    if (b === this.enemies.find(x => x.alive) || (!b.isAlly && !this.enemies.some(x => x.alive))) this.enemyTurns++;
    this.roundActed.add(b);
    if (this.alive().every(x => this.roundActed.has(x))) {
      this.rounds++; this.roundActed.clear();
      // 이번 라운드에 새로 열린 전용 스킬 알림
      for (const g of this.troop.grantSkills || []) {
        if (g.fromRound !== this.rounds) continue;
        const a = this.allies.find(x => x.id === g.who && x.alive);
        if (a && DATA.skills[g.id]) this.push({ k: 'banner', text: g.text || `${a.name} — 「${DATA.skills[g.id].name}」 을(를) 쓸 수 있다` });
      }
      this.tickClock();
    }
    this.checkEvents();
    // 상태 지속 줄이기 (자기 행동 중에 건 것은 이번엔 줄지 않음)
    const expired = [];
    b.states = b.states.filter(s => {
      const d = b.stateDef(s);
      if (d.until) return true;
      if (s.fresh) { s.fresh = false; return true; }
      s.turns--;
      if (s.turns <= 0) { expired.push(s); return false; }
      return true;
    });
    for (const s of expired) this.onExpire(b, s);
    // 재사용 대기
    for (const sid in b.cooldowns) {
      if (b.cdFresh[sid]) { b.cdFresh[sid] = false; continue; }
      if (--b.cooldowns[sid] <= 0) delete b.cooldowns[sid];
    }
    // 날씨 (부른 사람의 행동 횟수로)
    if (this.weather && this.weather.caster === b) {
      if (this.weather.fresh) this.weather.fresh = false;
      else if (--this.weather.turns <= 0) {
        this.push({ k: 'msg', text: DATA.weathers[this.weather.id].end || '날씨가 바뀌었다.' });
        this.weather = null;
        this.push({ k: 'weather', id: null });
      }
    }
    this.current = null;
  }

  onExpire(b, s) {
    const d = b.stateDef(s);
    this.push({ k: 'state', target: b, text: `${d.name} 끝`, color: '#aaaaaa' });
    if (d.onExpire && d.onExpire.state) this.addState(b, d.onExpire.state, d.onExpire.turns);
    // 영역전개 끝
    if (this.domainOwner === b && b.domain && b.domain.state === s.id) this.endDomain(b);
  }

  endDomain(b) {
    const dom = b.domain;
    this.domainOwner = null;
    this.push({ k: 'domain', who: b, on: false });
    if (dom.store && b.alive) {
      const dmg = Math.round(b.shikuStore * (dom.explodeRate || 1.5));
      this.push({ k: 'banner', text: `${DATA.states[dom.state].name} — 붕괴` });
      const targets = this.foes(b);
      this.push({ k: 'anim', anim: 'domain_dome', targets });
      for (const t of targets) if (dmg > 0) this.applyDamage(b, t, dmg, { text: '폭발' });
    }
    if (dom.after && b.alive) this.addState(b, dom.after.state, dom.after.turns);
    b.domain = null;
  }

  // ═════════ 상태 걸기 ═════════
  addState(t, id, turns, opt = {}) {
    const d = DATA.states[id];
    if (!d) { Loader.warn(`상태 "${id}" 가 data/states.js 에 없습니다`); return false; }
    if (!t.alive) return false;
    if (d.bad && t.defs().some(x => x.nullify)) { this.push({ k: 'state', target: t, text: '되감기로 무효', color: '#ffe9a0' }); return false; }
    const fresh = this.current === t;
    const n = turns ?? d.turns ?? 1;
    const cur = t.state(id);
    if (cur) {
      if (d.stack === 'extend') { cur.turns += d.extendBy || n; this.push({ k: 'state', target: t, text: `${d.name} 쌓임 (${cur.turns})`, color: d.color }); }
      else { cur.turns = Math.max(cur.turns, n); cur.fresh = cur.fresh || fresh; this.push({ k: 'state', target: t, text: d.name, color: d.color }); }
      return true;
    }
    t.states.push({ id, turns: n, fresh });
    this.push({ k: 'state', target: t, text: d.name, color: d.color });
    return true;
  }

  removeState(t, id, quiet) {
    const had = t.has(id);
    t.states = t.states.filter(s => s.id !== id);
    if (had && !quiet) this.push({ k: 'state', target: t, text: `${DATA.states[id].name} 풀림`, color: '#aaaaaa' });
  }

  ko(t) {
    t.hp = 0; t.gauge = 0;
    t.states = [];
    if (this.domainOwner === t) { this.domainOwner = null; t.domain = null; this.push({ k: 'domain', who: t, on: false }); }
    this.push({ k: 'ko', target: t });
    this.push({ k: 'msg', text: t.isAlly ? `${t.name}이(가) 쓰러졌다…` : `${t.name}을(를) 쓰러뜨렸다!` });
  }

  // ═════════ 행동 실행 ═════════
  // action: { kind: 'skill', skill, targets } | { kind: 'guard' } | { kind: 'item', item, target } | { kind: 'escape' }
  execute(b, action) {
    if (!action) return;
    if (action.kind === 'guard') return this.doGuard(b);
    if (action.kind === 'escape') return this.doEscape(b, false);
    if (action.kind === 'item') return this.doItem(b, action.item, action.target);
    if (action.kind === 'skill') return this.useSkill(b, action.skill, action.targets || []);
  }

  doGuard(b) {
    const g = this.cfg.guard;
    this.push({ k: 'banner', text: `${b.name} — 방어` });
    this.addState(b, 'guard');
    const v = Math.min(b.mmp - b.mp, Math.round(b.mmp * g.mpRecoverRate));
    if (v > 0) { b.mp += v; this.push({ k: 'dmg', target: b, value: v, heal: true, mp: true, hp: b.hp }); }
  }

  escapeChance() {
    const e = this.cfg.escape;
    const avg = l => l.reduce((a, b) => a + b.stat('spd'), 0) / Math.max(1, l.length);
    const r = avg(this.allies.filter(x => x.alive)) / Math.max(1, avg(this.enemies.filter(x => x.alive)));
    return Math.max(e.min, Math.min(e.max, e.base + (r - 1) * e.perSpeedRatio));
  }

  doEscape(b, sure) {
    if (this.troop.canEscape === false) { this.push({ k: 'msg', text: '이 전투에서는 도망칠 수 없다!' }); return; }
    if (sure || Math.random() < this.escapeChance()) {
      this.push({ k: 'msg', text: '무사히 도망쳤다.' });
      this.result = 3;
    } else this.push({ k: 'msg', text: '도망치지 못했다!' });
  }

  doItem(b, id, t) {
    const it = Inv.info(id);
    if (!it || Inv.count(id) <= 0) return;
    Inv.add(id, -1);
    this.push({ k: 'banner', text: `${b.name} — ${it.name}` });
    if (it.escape) return this.doEscape(b, true);
    t = t || b;
    const amount = (v, max) => typeof v === 'string' && v.endsWith('%') ? Math.round(max * parseFloat(v) / 100) : Number(v);
    if (it.hp && t.alive) { const v = Math.min(t.mhp - t.hp, amount(it.hp, t.mhp)); t.hp += v; this.push({ k: 'dmg', target: t, value: v, heal: true, hp: t.hp }); }
    if (it.mp && t.alive) { const v = Math.min(t.mmp - t.mp, amount(it.mp, t.mmp)); t.mp += v; this.push({ k: 'dmg', target: t, value: v, heal: true, mp: true, hp: t.hp }); }
    if (it.focus && t.alive) { t.focus = Math.min(this.cfg.focus.max, t.focus + amount(it.focus, 100)); this.push({ k: 'state', target: t, text: `집중 +${it.focus}`, color: '#ffd27a' }); }
    for (const sid of it.cure || []) this.removeState(t, sid);
  }

  useSkill(b, sid, targets) {
    const s = DATA.skills[sid];
    const cfg = this.cfg;
    if (!s) { Loader.warn(`스킬 "${sid}" 가 data/skills.js 에 없습니다`); return; }
    this.curSkill = sid;
    // 대가
    const c = s.cost || {};
    if (c.mp === 'all') b.mp = 0; else b.mp = Math.max(0, b.mp - (c.mp || 0));
    if (c.focus) b.focus = Math.max(0, b.focus - c.focus);
    if (c.hpPct) {
      const v = Math.ceil(b.mhp * c.hpPct / 100);
      b.hp = Math.max(1, b.hp - v);
      this.push({ k: 'dmg', target: b, value: v, text: '대가', hp: b.hp });
    }
    if (s.cooldown) { b.cooldowns[sid] = s.cooldown; b.cdFresh[sid] = true; }
    b.used[sid] = (b.used[sid] || 0) + 1;

    this.push({ k: sid === 'attack' ? 'act' : 'banner', text: `${b.name} — ${s.name}`, who: b });
    if (sid !== 'attack') this.push({ k: 'act', who: b });

    // 영역전개
    if (s.domain) {
      const dom = s.domain;
      this.push({ k: 'domain', who: b, on: true, name: s.name });
      this.domainOwner = b;
      b.domain = dom;
      b.muonStacks = 0; b.shikuStore = 0;
      this.addState(b, dom.state, dom.turns ?? cfg.domain.duration);
      return;
    }
    // 날씨
    if (s.weather) {
      this.weather = { id: s.weather.id, turns: s.weather.turns || 3, caster: b, fresh: true };
      this.push({ k: 'anim', anim: s.anim, targets: [b] });
      this.push({ k: 'weather', id: s.weather.id });
      this.push({ k: 'msg', text: DATA.weathers[s.weather.id].start || '날씨가 바뀌었다.' });
    }

    const tgt = s.target || 'enemy';
    if (tgt === 'enemies') targets = this.targetable(b, s);
    else if (tgt === 'allies') targets = this.friends(b);
    else if (tgt === 'self') targets = [b];
    targets = targets.filter(t => t && (t.alive));
    if (!targets.length && OFFENSIVE[tgt]) {
      const re = this.targetable(b, s);           // 고른 대상이 이미 쓰러졌으면 다른 대상으로
      if (re.length) targets = [re[Math.floor(Math.random() * re.length)]];
      else { this.push({ k: 'msg', text: '노릴 대상이 없다.' }); return; }
    }

    if (s.anim && !s.weather) this.push({ k: 'anim', anim: s.anim, targets });
    let dealt = false;
    const killed = [];
    const offensive = OFFENSIVE[tgt] || (s.formula && !s.heal);
    for (const t of targets) {
      if (offensive) {
        for (let h = 0; h < (s.hits || 1); h++) {
          if (!t.alive) break;
          const r = this.hit(b, t, s);
          if (r > 0) dealt = true;
          if (!t.alive) killed.push(t);
        }
        if (t.alive && s.gauge) {
          t.gauge = Math.max(0, t.gauge + s.gauge);
          this.push({ k: 'gauge', target: t, delta: s.gauge });
        }
      }
      if (s.heal && t.alive) {
        const v = Math.min(t.mhp - t.hp, Math.round(typeof s.heal === 'string' && s.heal.endsWith('%')
          ? t.mhp * parseFloat(s.heal) / 100 : Formula.eval(s.heal, b.view(), t.view())));
        t.hp += v;
        this.push({ k: 'dmg', target: t, value: v, heal: true, hp: t.hp });
      }
      if (s.cleanse) for (const st of t.states.slice()) if (t.stateDef(st).bad) this.removeState(t, st.id);
      // dispel: 좋은 상태(영역전개 제외)를 지운다 — 4장 '되감아'
      if (s.dispel && t.alive) for (const st of t.states.slice()) if (!t.stateDef(st).bad && !st.id.startsWith('domain_')) this.removeState(t, st.id);
      for (const e of s.states || []) {
        if ((e.to || 'target') !== 'target' || !t.alive) continue;
        if (Math.random() < (e.chance ?? 1)) this.addState(t, e.id, e.turns);
        else if (e.chance !== undefined) this.push({ k: 'state', target: t, text: 'miss', color: '#888' });
      }
    }
    for (const e of s.states || []) {
      const to = e.to || 'target';
      if (to === 'target' || Math.random() >= (e.chance ?? 1)) continue;
      const list = to === 'self' ? [b] : to === 'allies' ? this.friends(b) : to === 'enemies' ? this.foes(b) : [];
      for (const x of list) this.addState(x, e.id, e.turns);
    }
    if (s.selfGauge) { b.gauge = Math.max(0, b.gauge + s.selfGauge); this.push({ k: 'gauge', target: b, delta: s.selfGauge }); }
    if (dealt) b.focus = Math.min(cfg.focus.max, b.focus + cfg.focus.onHit);
    if (s.onKill && killed.length && s.onKill.focus) {
      b.focus = Math.min(cfg.focus.max, b.focus + s.onKill.focus);
      this.push({ k: 'state', target: b, text: `집중 +${s.onKill.focus}`, color: '#ffd27a' });
    }
    // 공격하면 은신 풀림 (영역 무음묵화 중에는 그대로)
    if (offensive) for (const st of b.states.slice()) if (b.stateDef(st).breakOnAttack) this.removeState(b, st.id);
    // 이벤트 스킬: 쓰면 변수를 켜고(setFlag) 전투를 이긴 것으로 끝냄(endBattle)
    if (s.setFlag) Flags.set(s.setFlag, true);
    if (s.endBattle) { this.survived = true; this.result = 1; }
    this.curSkill = null;
    this.checkEvents();
  }

  // 한 번 때리기 → 준 피해 (빗나가면 0)
  hit(a, t, s) {
    const cfg = this.cfg.damage;
    const A = a.view(), B = t.view();
    // 명중
    if (!s.sureHit) {
      const w = this.weather && DATA.weathers[this.weather.id];
      const wEvade = w && w.evade && this.weather.caster.side === t.side ? w.evade : 0;
      const chance = Formula.eval(cfg.hitRate, A, B) + a.sum('hit') - t.sum('evade') - wEvade;
      if (Math.random() > chance) { this.push({ k: 'dmg', target: t, miss: true, hp: t.hp }); return 0; }
    }
    const isTech = s.type === '술식' || s.type === '영역';
    let dmg = Formula.eval(s.formula || (isTech ? cfg.technique : cfg.physical), A, B);
    for (const bn of s.bonus || []) if (this.cond(bn.when, a, t)) dmg *= bn.x;
    dmg *= 1 + (Math.random() * 2 - 1) * cfg.variance;
    // 치명타
    const muon = a.state('domain_muon');
    let crit = !!s.crit;
    if (!crit && a.has('crit_next')) { crit = true; this.removeState(a, 'crit_next', true); }
    if (!crit && muon && a.domain && a.domain.lastTurnCrit && !muon.fresh && muon.turns === 1) crit = true;
    if (!crit && Math.random() < Formula.eval(cfg.critRate, A, B)) crit = true;
    if (crit) dmg *= cfg.critMult;
    // 무음묵화: 벨 때마다 누적
    if (muon && a.domain && a.domain.stackDamage) { dmg *= 1 + a.domain.stackDamage * a.muonStacks; a.muonStacks++; }
    dmg *= this.adaptRate(t, s);
    dmg = Math.max(cfg.min, Math.round(dmg));
    for (const d of t.defs()) if (d.damageRate) dmg = Math.max(cfg.min, Math.round(dmg * d.damageRate));
    const dealt = this.applyDamage(a, t, dmg, { crit, kokusen: s.type === '흑섬', skill: this.curSkill });
    if (crit && dealt > 0) {
      const p = a.passive('onCritFocus');
      if (p) { a.focus = Math.min(this.cfg.focus.max, a.focus + p.onCritFocus); this.push({ k: 'state', target: a, text: `미학 · 집중 +${p.onCritFocus}`, color: '#ffd27a' }); }
    }
    return dealt;
  }

  // 적응 (적의 adapt: { per, min }) — 같은 속성(스킬의 elem, 없으면 type)으로 맞을수록 피해가 줄어든다.
  // 스킬의 noAdapt: true 는 적응을 무시한다. 맞고 난 뒤 횟수가 늘어난다.
  adaptRate(t, s) {
    const ad = !t.isAlly && t.def.adapt;
    if (!ad || s.noAdapt) return 1;
    const key = s.elem || s.type || '체술';
    t.adapted = t.adapted || {};
    const n = t.adapted[key] || 0;
    t.adapted[key] = n + 1;
    if (n === 0) return 1;
    if (n === 1) this.push({ k: 'msg', text: `${t.name}의 등 뒤 법진이 돌았다. 「${key}」 에 적응하기 시작했다.` });
    return Math.max(ad.min ?? 0.2, 1 - (ad.per ?? 0.25) * n);
  }

  // 피해 적용 (되감기·생존 본능·시공단절 누적까지)
  applyDamage(a, t, dmg, info = {}) {
    // 되감기
    const nul = t.defs().find(d => d.nullify);
    if (nul) {
      this.push({ k: 'dmg', target: t, value: 0, text: '되감기', hp: t.hp });
      if (nul.reflect && a && a !== t && a.alive) {
        const back = Math.round(dmg * nul.reflect);
        this.push({ k: 'msg', text: `${nul.name} — 피해를 그대로 돌려준다!` });
        this.applyDamage(null, a, back, { text: '반사' });
      }
      return 0;
    }
    // 생존 본능 (전투당 1회)
    const p = t.passive('lowHpPct');
    if (p && !t.flags.autoRewind && t.hp - dmg <= t.mhp * p.lowHpPct / 100) {
      t.flags.autoRewind = true;
      this.push({ k: 'banner', text: `${t.name} — 생존 본능` });
      this.push({ k: 'dmg', target: t, value: 0, text: '되감기', hp: t.hp });
      this.addState(t, p.lowHpState || 'rewind');
      return 0;
    }
    // 마무리 고정: 정해진 사람(기술)이 아니면 체력 1에서 멈춘다
    if (t.hp - dmg < 1 && this.finisherLocked(t, a, info.skill)) {
      dmg = Math.max(0, t.hp - 1);
      if (!this.finisherHinted) { this.finisherHinted = true; this.push({ k: 'banner', text: this.troop.finisher.hint || '마지막 일격을 기다리고 있다…' }); }
    }
    t.hp = Math.max(0, t.hp - dmg);
    this.push({ k: 'dmg', target: t, value: dmg, crit: info.crit, kokusen: info.kokusen, text: info.text, hp: t.hp });
    if (t.alive) t.focus = Math.min(this.cfg.focus.max, t.focus + this.cfg.focus.onDamaged);
    if (a && a.has('domain_shiku') && a.domain && a.domain.store) a.shikuStore += dmg;
    if (!t.alive) this.ko(t);
    return dmg;
  }

  // ═════════ 동료 자동 행동 (파티 2번부터, battleConfig.allyAuto) ═════════
  // 1) 체력 35% 이하 아군이 있으면 회복·보호  2) 아직 안 건 강화·약화  3) 쓸 수 있는 가장 센 공격을 체력 낮은 적에게
  // 주력은 30% 남겨 둠. 흑섬·영역은 집중이 꽉 찼을 때만.
  // 캐릭터 데이터의 ai: { style: "attack" | "support" | "balanced", prefer: ["스킬ID", …] }
  allyAction(b) {
    const A = Object.assign({ healBelow: 0.35, keepMp: 0.30 }, this.cfg.allyAi || {});
    const ai = b.def.ai || {};
    const style = ai.style || 'balanced', prefer = ai.prefer || [];
    const full = b.focus >= this.cfg.focus.max;
    const ids = ['attack'].concat(b.skillIds()).filter((id, i, a) => a.indexOf(id) === i && DATA.skills[id] && this.usable(b, id).ok).filter(id => {
      const s = DATA.skills[id];
      if ((s.type === '흑섬' || s.type === '영역') && !full) return false;
      const c = s.cost || {};
      if (c.mp === 'all') return full;
      if (c.mp && b.mp - c.mp < b.mmp * A.keepMp) return false;
      return true;
    });
    const sk = id => DATA.skills[id];
    const helpsAlly = s => s.heal || s.cleanse || (s.states || []).some(e => (e.to === 'allies' || e.to === 'self' || (s.target === 'ally' || s.target === 'allies')) && DATA.states[e.id] && !DATA.states[e.id].bad);
    // 한 차례만 가는 방어(방어·버티기·두꺼비 등 until: nextTurn)는 다친 아군이 있을 때만 — 매번 다시 걸 수 있어 공격을 안 하게 됨
    const shortGuard = s => !s.heal && !s.cleanse && (s.states || []).length > 0 && (s.states || []).every(e => DATA.states[e.id] && DATA.states[e.id].until === 'nextTurn' && !DATA.states[e.id].bad);
    const bonus = id => (prefer.includes(id) ? 1000 : 0);
    const friends = this.friends(b);
    // 0) 잠듦·가라앉음처럼 동료가 풀어 줘야 하는 상태(rescue)가 걸린 아군 → rescue 스킬로 먼저 구한다
    const stuck = friends.find(x => x !== b && x.defs().some(d => d.rescue));
    if (stuck) {
      const id = ids.find(id => sk(id).rescue);
      if (id) return { kind: 'skill', skill: id, targets: [stuck] };
    }
    // 0) 마무리 고정 전투: 내가 마무리할 사람이고 적이 버티고 있으면 그 기술로
    const fin = this.troop.finisher;
    if (fin && (fin.who === b.id || (fin.who === 'leader' && b === this.allies[0]))) {
      const e = this.foes(b).find(x => x.hp <= 1 || x.hp <= x.mhp * (fin.readyPct ?? 0) / 100);
      const fid = fin.skill || null;
      if (e && (!fid || ids.includes(fid))) return { kind: 'skill', skill: fid || 'attack', targets: [e] };
    }
    const hurt = friends.filter(x => x.hp / x.mhp <= A.healBelow).sort((x, y) => x.hp / x.mhp - y.hp / y.mhp);
    // 1) 회복·보호
    if (hurt.length && style !== 'attack' || hurt.length && style === 'attack' && hurt[0] === b) {
      for (const id of ids.filter(id => helpsAlly(sk(id))).sort((x, y) => bonus(y) - bonus(x))) {
        const s = sk(id);
        const t = s.target === 'self' ? [b] : s.target === 'allies' ? friends : [hurt[0]];
        if (shortGuard(s) && t.every(x => (s.states || []).every(e => x.has(e.id)))) continue;   // 이미 같은 보호가 걸려 있음
        if (s.target !== 'self' || hurt.includes(b) || !s.heal) return { kind: 'skill', skill: id, targets: t };
      }
    }
    // 2) 아직 안 건 강화·약화
    if (style !== 'attack' || prefer.length) {
      for (const id of ids.slice().sort((x, y) => bonus(y) - bonus(x))) {
        const s = sk(id);
        if (s.heal || !(s.states || []).length || shortGuard(s)) continue;
        if (style === 'attack' && !prefer.includes(id)) continue;
        const off = OFFENSIVE[s.target || 'enemy'];
        const tgts = this.targetable(b, s);
        const need = (s.states || []).some(e => {
          const to = e.to || 'target';
          const list = to === 'self' ? [b] : to === 'allies' ? friends : to === 'enemies' ? this.foes(b) : tgts;
          return list.some(x => !x.has(e.id));
        });
        if (!need) continue;
        if (off && s.formula === undefined && !s.power && (s.states || []).every(e => (e.to || 'target') === 'target')) {
          const t = tgts.find(x => (s.states || []).some(e => !x.has(e.id)));
          if (t) return { kind: 'skill', skill: id, targets: [t] };
          continue;
        }
        if (!off) {
          const t = s.target === 'self' ? [b] : s.target === 'allies' ? friends : [friends.find(x => (s.states || []).some(e => !x.has(e.id))) || b];
          return { kind: 'skill', skill: id, targets: t };
        }
      }
    }
    // 3) 가장 센 공격 → 체력 낮은 적
    const foes = this.foes(b);
    if (!foes.length) return { kind: 'guard' };
    const opts = [];   // [값, 행동]
    for (const id of ids) {
      const s = sk(id);
      if (!OFFENSIVE[s.target || 'enemy'] && !(s.formula && !s.heal)) continue;
      const cand = this.targetable(b, s);
      if (!cand.length) continue;
      const t = cand.slice().sort((x, y) => x.hp - y.hp)[0];
      const isTech = s.type === '술식' || s.type === '영역';
      let v = 0;
      try { v = Formula.eval(s.formula || (isTech ? this.cfg.damage.technique : this.cfg.damage.physical), b.view(), t.view()); } catch (e) { v = 1; }
      v = Math.max(1, v) * (s.hits || 1) * ((s.target === 'enemies') ? cand.length : 1) + bonus(id);
      opts.push([v, { kind: 'skill', skill: id, targets: [t] }]);
    }
    if (!opts.length) return { kind: 'guard' };
    // 가장 센 것과 비슷한(allyAi.mix, 기본 85% 이상) 공격 중에서 골고루 — 같은 기술만 반복하지 않게
    const top = Math.max(...opts.map(o => o[0])), near = opts.filter(o => o[0] >= top * (A.mix ?? 0.85));
    return near[Math.floor(Math.random() * near.length)][1];
  }

  // ═════════ 적 / 혼란 행동 ═════════
  enemyAction(b) {
    const pats = (b.def.skills || []).filter(p => DATA.skills[p.id] && this.cond(p.if, b, null, p.id) && this.usable(b, p.id).ok);
    let sid = 'attack';
    if (pats.length) {
      const total = pats.reduce((a, p) => a + (p.rate || 1), 0);
      let r = Math.random() * total;
      for (const p of pats) { r -= p.rate || 1; if (r <= 0) { sid = p.id; break; } }
    }
    const s = DATA.skills[sid];
    const cand = this.targetable(b, s);
    if (!cand.length) { this.push({ k: 'msg', text: `${b.name}은(는) 노릴 대상을 찾지 못했다.` }); return null; }
    let targets;
    if (s.target === 'ally') targets = [cand.slice().sort((x, y) => x.hp / x.mhp - y.hp / y.mhp)[0]];
    else if (s.target === 'enemies' || s.target === 'allies') targets = cand;
    else if (s.target === 'self') targets = [b];
    else if (s.targetLeader && cand.includes(this.allies[0])) targets = [this.allies[0]];   // 파티 1번만 노리는 기술
    else targets = [cand[Math.floor(Math.random() * cand.length)]];
    return { kind: 'skill', skill: sid, targets };
  }

  confusedAction(b) {
    const others = this.alive().filter(x => x !== b);
    if (!others.length) return null;
    return { kind: 'skill', skill: 'attack', targets: [others[Math.floor(Math.random() * others.length)]] };
  }

  // ═════════ 마무리 고정 (무리의 finisher: { who, skill, hint, enemy }) ═════════
  //  who: 마지막 일격을 넣을 캐릭터 id ("leader" = 파티 1번) / skill: 그 기술만 (없으면 아무 공격)
  //  enemy: 고정할 적 id (없으면 모든 적) — 마무리할 사람이 쓰러졌거나 없으면 고정이 풀린다 (진행이 막히지 않게)
  finisherLocked(t, a, sid) {
    const f = this.troop.finisher;
    if (!f || !t || t.isAlly) return false;
    if (f.enemy && f.enemy !== t.id) return false;
    const whoB = f.who === 'leader' ? this.allies[0] : f.who ? this.allies.find(x => x.id === f.who) : null;
    if (f.who && (!whoB || !whoB.alive)) return false;
    // 그 기술을 쓸 수 있는 사람이 없으면(모름·기력 부족) 잠그지 않는다 — 막혀서 끝나지 않는 전투 방지
    const need = ((DATA.skills[f.skill] || {}).cost || {}).mp || 0;
    if (f.skill && !this.allies.some(x => x.alive && x.skillIds().includes(f.skill) && x.mp >= need)) return false;
    const okWho = !f.who || a === whoB;
    const okSkill = !f.skill || sid === f.skill;
    return !(okWho && okSkill);
  }

  // ═════════ 교대 (battleConfig.bench.mode "turn") ═════════
  // 출전 중인 아군 out(파티 1번 제외)과 대기 멤버 m 을 바꾼다
  canSwap() { const bc = this.cfg.bench || {}; return bc.mode === 'turn' && this.bench.length > 0 && this.troop.noSwap !== true; }
  swap(out, m) {
    const i = this.allies.indexOf(out);
    if (i <= 0 || !this.bench.includes(m)) return null;
    const keep = out.member;
    keep.hp = out.alive ? out.hp : (this.cfg.afterBattle.reviveHp || 1);
    keep.mp = out.mp;
    const nb = new Battler(this, 'ally', out.index, m);
    nb.gauge = out.alive ? out.gauge : 0;
    this.allies[i] = nb;
    this.bench[this.bench.indexOf(m)] = keep;
    const st = this.start.find(x => x.b === out);
    if (st) Object.assign(st, { b: nb, hp: nb.hp, mp: nb.mp });
    if (this.roundActed.has(out)) { this.roundActed.delete(out); this.roundActed.add(nb); }
    this.push({ k: 'swap', out, into: nb });
    this.push({ k: 'banner', text: `교대 — ${out.name} → ${nb.name}` });
    return nb;
  }

  // ═════════ 시계 (무리의 clock) — 바늘이 끝에 닿으면 '불러오기': 아군은 처음 상태로, 적 체력은 그대로 ═════════
  //  clock: { end: 6, perRound: 1, speedPerLoop: 0.25, maxPerRound: 2, defPerLoop: 0.06, minDef: 0.5,
  //           loopVar: "반복_횟수", weakState: "…", weakIf: "조건", text: "불러오는 중이에요~" }
  clockInit() {
    const c = this.troop.clock;
    if (!c) return;
    this.clock = { hour: 0, reloads: 0 };
    this.clockApply();
    if (c.weakState && Cond.test(c.weakIf)) for (const e of this.enemies) this.addState(e, c.weakState, 999);
    this.takeLog();
    this.push({ k: 'clock', hour: 0, end: c.end || 6 });
  }
  clockLoops() { const c = this.troop.clock; return (Number(Flags.get(c.loopVar || '반복_횟수')) || 0) + this.clock.reloads; }
  clockSpeed() { const c = this.troop.clock; return Math.min(c.maxPerRound || 3, (c.perRound || 1) + (c.speedPerLoop || 0) * this.clockLoops()); }
  clockApply() {
    const c = this.troop.clock;
    const m = Math.max(c.minDef ?? 0.5, 1 - (c.defPerLoop || 0) * this.clockLoops());
    for (const e of this.enemies) { e.statMult.def = m; e.statMult.mdf = m; }
  }
  tickClock() {
    const c = this.troop.clock;
    if (!c || !this.clock || this.result) return;
    this.clock.hour = Math.min(c.end || 6, this.clock.hour + this.clockSpeed());
    this.push({ k: 'clock', hour: this.clock.hour, end: c.end || 6 });
    if (this.clock.hour < (c.end || 6)) return;
    // 불러오기
    this.clock.reloads++;
    this.clock.hour = 0;
    this.push({ k: 'reload', text: c.text || '불러오는 중이에요~' });
    for (const st of this.start) {
      const b = st.b;
      b.hp = st.hp; b.mp = st.mp; b.focus = 0; b.states = []; b.cooldowns = {}; b.gauge = 0;
      this.push({ k: 'revive', target: b });
    }
    this.weather = null; this.push({ k: 'weather', id: null });
    if (this.domainOwner && this.domainOwner.isAlly) { this.domainOwner.domain = null; this.domainOwner = null; this.push({ k: 'domain', on: false }); }
    this.clockApply();
    if (c.weakState) for (const e of this.enemies) if (e.alive && !e.has(c.weakState)) this.addState(e, c.weakState, 999);
    this.push({ k: 'clock', hour: 0, end: c.end || 6 });
    this.push({ k: 'msg', text: c.after || '처음으로 돌아왔다. …적의 상처는 그대로다.' });
  }

  // ═════════ 체력 이벤트 (무리의 hpEvents: [{ below: 30, say, name, text, state: { to, id, turns }, echo }]) ═════════
  //  적(살아 있는 첫 적) 체력이 below% 아래로 내려가면 한 번
  checkEvents() {
    const list = this.troop.hpEvents;
    if (!list) return;
    const e = this.enemies.find(x => x.alive) || this.enemies[0];
    if (!e) return;
    list.forEach((ev, i) => {
      if (this.firedEvents.has(i) || e.hp > e.mhp * ev.below / 100) return;
      this.firedEvents.add(i);
      if (ev.echo) this.push({ k: 'echo', text: ev.echo });
      if (ev.text) this.push({ k: 'say', name: ev.name || '', text: ev.text });
      if (ev.banner) this.push({ k: 'banner', text: ev.banner });
      if (ev.state) {
        const to = ev.state.to || 'leader';
        const list2 = to === 'leader' ? [this.allies[0]] : to === 'allies' ? this.friends(this.allies[0]) : to === 'enemy' ? [e] : [];
        for (const x of list2) if (x && x.alive) this.addState(x, ev.state.id, ev.state.turns);
      }
    });
  }

  // ═════════ 끝났는지 ═════════
  // 0 = 계속, 1 = 승리(또는 버팀), 2 = 패배, 3 = 도주
  checkEnd() {
    if (this.result) return this.result;
    const tr = this.troop;
    if (!this.allies.some(b => b.alive)) return (this.result = 2);
    if (!this.enemies.some(b => b.alive)) return (this.result = 1);
    if ((tr.mode === 'lose' || tr.mode === 'survive') && tr.turns && this.turnCount() >= tr.turns) { this.survived = true; return (this.result = 1); }
    if (tr.mode === 'survive' && tr.hpPct && this.enemies.some(b => b.alive && b.hp <= b.mhp * tr.hpPct / 100)) { this.survived = true; return (this.result = 1); }
    return 0;
  }

  // 전투가 끝나면 파티에 체력·주력을 돌려주고, 이겼으면 보상 계산
  finish() {
    const cfg = this.cfg;
    for (const b of this.allies) {
      const m = b.member;
      m.hp = b.alive ? b.hp : (cfg.afterBattle.reviveHp || 1);
      m.mp = b.mp;
      m.focus = cfg.focus.keepAfterBattle ? b.focus : 0;
    }
    // 무리의 trackUse: { 스킬ID: "변수" } — 아군이 그 스킬을 쓴 횟수를 변수에 적음 (대사 분기용)
    //   (여러 스킬을 같은 변수에 적으면 합계)
    const tracked = {};
    for (const [sid, v] of Object.entries(this.troop.trackUse || {})) tracked[v] = (tracked[v] || 0) + this.allies.reduce((a, b) => a + (b.used[sid] || 0), 0);
    for (const [v, n] of Object.entries(tracked)) Flags.set(v, n);
    if (this.result !== 1) return null;
    const dead = this.enemies.filter(e => !e.alive);
    const tr = this.troop;
    const exp = tr.exp !== undefined ? tr.exp : dead.reduce((a, e) => a + (e.def.exp || 0), 0);
    const yen = tr.yen !== undefined ? tr.yen : dead.reduce((a, e) => a + (e.def.yen || 0), 0);
    const drops = [];
    for (const e of dead) for (const d of e.def.drops || []) if (Math.random() < (d.chance ?? 1)) drops.push(d.item);
    return { exp, yen, drops };
  }
}
