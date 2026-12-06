// 그림 불러오기. 데이터의 sprite.image 경로가 있으면 미리 읽어 두고,
// 다 읽히면 도형 대신 그림으로 그린다. 실패하면 도형으로 남는다.
YM.assets = (function () {
  const cache = {};
  function load(path) {
    if (!path || cache[path]) return;
    const img = new Image();
    img.src = path;
    cache[path] = img;
  }
  return {
    load,
    get(path) {
      const img = path && cache[path];
      return img && img.complete && img.naturalWidth > 0 ? img : null;
    },
    preloadData() {
      const groups = [YM_DATA.characters, YM_DATA.enemies];
      for (const g of groups) for (const id in g) load(g[id].sprite && g[id].sprite.image);
    },
  };
})();
