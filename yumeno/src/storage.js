// 진행 상황 저장 (localStorage). 2단계 이후 런 정보도 여기에 붙인다.
YM.storage = (function () {
  const KEY = 'yumeno_dream_save';
  const VERSION = 1;

  function fresh() {
    return {
      version: VERSION,
      stats: { battles: 0, wins: 0, losses: 0, bestTime: null, skillsCast: 0 },
      settings: { speed: 1 },
      run: null, // 2단계: 진행 중인 런
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return fresh();
      const data = JSON.parse(raw);
      if (!data || data.version !== VERSION) return fresh();
      // 새로 생긴 필드가 빠져 있으면 채운다
      const base = fresh();
      return Object.assign(base, data, {
        stats: Object.assign(base.stats, data.stats),
        settings: Object.assign(base.settings, data.settings),
      });
    } catch (e) {
      return fresh();
    }
  }

  let cache = load();

  return {
    get data() { return cache; },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { /* 저장 공간 없음 */ }
    },
    reset() { cache = fresh(); this.save(); },
  };
})();
