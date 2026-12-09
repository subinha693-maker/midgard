// 플래그(스위치)와 변수를 한곳에서 관리한다.
//  · 보통 값  : 세이브 파일에 함께 저장, 새 게임이면 초기화
//  · 영구 값  : data/flags.js 에서 persist: true 이거나 "조각_" 으로 시작하는 이름
//               → 저장소(Store)에 따로 저장, 새 게임에도 남음
const Flags = {
  values: {},
  persist: {},
  PERSIST_KEY: 'yumeno_dream_persist',
  listeners: [],
  ver: 0,          // 값이 바뀔 때마다 +1 (필드가 조건을 다시 볼지 정할 때 씀)

  isPersistent(name) {
    const d = DATA.flags && DATA.flags[name];
    if (d && d.persist) return true;
    return (DATA.persistentPrefixes || []).some(p => name.startsWith(p));
  },

  defaultOf(name) {
    const d = DATA.flags && DATA.flags[name];
    if (d && 'default' in d) return d.default;
    return undefined;
  },

  get(name) {
    const store = this.isPersistent(name) ? this.persist : this.values;
    if (Object.prototype.hasOwnProperty.call(store, name)) return store[name];
    const d = this.defaultOf(name);
    return d === undefined ? 0 : d;
  },

  set(name, value) {
    this.ver++;
    if (this.isPersistent(name)) {
      this.persist[name] = value;
      this.savePersist();
    } else {
      this.values[name] = value;
    }
    this.listeners.forEach(fn => fn(name, value));
  },

  add(name, n) {
    const cur = Number(Cond.num(this.get(name))) || 0;
    this.set(name, cur + Number(n));
  },

  toggle(name) { this.set(name, !this.get(name)); },

  // 새 게임: 보통 값만 지움
  resetSession() { this.ver++; this.values = {}; },

  snapshot() { return JSON.parse(JSON.stringify(this.values)); },
  restore(obj) { this.ver++; this.values = obj ? JSON.parse(JSON.stringify(obj)) : {}; },

  loadPersist() {
    try { this.persist = JSON.parse(Store.get(this.PERSIST_KEY)) || {}; delete this.persist._t; }
    catch (e) { this.persist = {}; }
  },
  savePersist() {
    try { Store.set(this.PERSIST_KEY, JSON.stringify(Object.assign({ _t: Date.now() }, this.persist))); }
    catch (e) { console.warn('영구 데이터 저장 실패', e); }
  },

  // 디버그·기록 화면용: 알려진 모든 이름
  allNames() {
    const names = new Set(Object.keys(DATA.flags || {}));
    Object.keys(this.values).forEach(n => names.add(n));
    Object.keys(this.persist).forEach(n => names.add(n));
    Object.keys(DATA.memories || {}).forEach(n => names.add(n));
    return [...names];
  },
};
