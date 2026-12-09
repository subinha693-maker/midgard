// 저장소: 세이브·영구 기록을 담는 곳
//  1) 메모리 (항상 됨 — 브라우저 저장이 막혀도 지금 켜 둔 동안은 이어하기 가능)
//  2) localStorage (브라우저에 남음. 파일로 열 때·일반 웹)
//  3) Claude 아티팩트에서 열면 계정 저장 (data/users/<내 id>/) — 기기·브라우저가 바뀌어도 남음
//     켜질 때 둘을 비교해 더 최근 것을 쓰고, 계정에 없는 예전 브라우저 세이브는 계정으로 옮긴다.
const Store = {
  mem: {},
  cloud: null,       // 계정 저장 컬렉션 (없으면 null)
  ready: false,      // 계정 저장을 다 읽었나
  listeners: [],
  pending: {},       // 키별로 보낼 최신 값
  writing: {},

  get(k) {
    if (k in this.mem) return this.mem[k];
    try { const v = localStorage.getItem(k); if (v != null) { this.mem[k] = v; return v; } } catch (e) {}
    return null;
  },
  set(k, v) {
    this.mem[k] = v;                       // 메모리에는 항상 들어감
    try { localStorage.setItem(k, v); } catch (e) {}
    this.push(k, v);
    return true;
  },
  // 계정 저장을 읽고 나면 (다시) 불림. 반환값으로 해제
  onSync(fn) { this.listeners.push(fn); return () => { this.listeners = this.listeners.filter(f => f !== fn); }; },
  fire() { this.ready = true; this.listeners.slice().forEach(f => { try { f(); } catch (e) { console.warn(e); } }); },

  // 세이브의 시각 (어느 쪽이 최신인지 비교용)
  stamp(v) {
    try { const d = JSON.parse(v); return (d && d.header && d.header.savedAt) || (d && d._t) || 0; } catch (e) { return 0; }
  },
  docId(k) { return k.replace(/[^a-zA-Z0-9_-]/g, '_'); },

  // 계정 저장으로 보내기 (한 문서에 한 번에 하나씩, 마지막 값만)
  push(k, v) {
    if (!this.cloud) return;
    this.pending[k] = v;
    if (this.writing[k]) return;
    this.writing[k] = true;
    const loop = async () => {
      while (k in this.pending) {
        const val = this.pending[k]; delete this.pending[k];
        try { await this.cloud.doc(this.docId(k)).set({ k, v: val, t: Date.now() }); }
        catch (e) { console.warn('계정 저장 실패', k, e && e.message); }
      }
      this.writing[k] = false;
    };
    loop();
  },

  async init(keys) {
    const done = () => this.fire();
    const timer = setTimeout(done, 12000);   // 응답이 없으면 브라우저 저장만으로 진행
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      const db = await window.claude.use('db');
      const user = db && await window.claude.use('user');
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      const col = db.collection('data/users/' + id);
      const snaps = await Promise.all(keys.map(k => col.doc(this.docId(k)).get().catch(() => null)));
      this.cloud = col;
      keys.forEach((k, i) => {
        const s = snaps[i];
        const remote = s && s.exists ? (s.data() || {}).v : null;
        const local = this.get(k);
        if (remote != null && (local == null || this.stamp(remote) >= this.stamp(local))) {
          this.mem[k] = remote;
          try { localStorage.setItem(k, remote); } catch (e) {}
        } else if (local != null && s && (remote == null || this.stamp(local) > this.stamp(remote))) {
          this.push(k, local);   // 예전 브라우저 세이브 → 계정으로 옮김
        }
      });
    } catch (e) {
      console.warn('계정 저장 연결 실패', e && e.message);
    } finally {
      clearTimeout(timer);
      done();
    }
  },
};
