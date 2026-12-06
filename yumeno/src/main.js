// 시작점: 캔버스 크기 맞추기, 입력 연결, 화면 전환, 매 프레임 루프.
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const BASE_W = 960, BASE_H = 540; // 이 크기를 기준으로 화면에 맞춰 늘린다
  const view = { W: BASE_W, H: BASE_H, scale: 1, dpr: 1 };

  function resize() {
    const vw = window.innerWidth, vh = window.innerHeight;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.scale = Math.min(vw / BASE_W, vh / BASE_H);
    view.W = vw / view.scale;   // 화면이 더 넓으면 논리 폭이 늘어난다
    view.H = vh / view.scale;
    canvas.width = Math.round(vw * view.dpr);
    canvas.height = Math.round(vh * view.dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 200));
  resize();

  const app = {
    scene: null,
    goTitle() { this.scene = new YM.TitleView(this); },
    startBattle(id) { this.scene = new YM.BattleView(this, id); },
    requestFullscreen() {
      const el = document.documentElement;
      if (document.fullscreenElement || !el.requestFullscreen) return;
      el.requestFullscreen().then(() => {
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
      }).catch(() => {});
    },
  };
  YM.app = app;

  // 입력: 마우스와 터치를 pointer 이벤트 하나로 받는다
  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / view.scale, (e.clientY - r.top) / view.scale];
  }
  let activePointer = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (activePointer !== null) return; // 한 손가락만
    activePointer = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    const [x, y] = toLogical(e);
    app.scene.pointerDown(x, y);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activePointer) return;
    const [x, y] = toLogical(e);
    app.scene.pointerMove(x, y);
  });
  const up = (e) => {
    if (e.pointerId !== activePointer) return;
    activePointer = null;
    const [x, y] = toLogical(e);
    app.scene.pointerUp(x, y);
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // 화면을 벗어나면 전투 일시정지
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && app.scene && 'paused' in app.scene && !app.scene.b.result) app.scene.paused = true;
  });

  YM.assets.preloadData();
  // #battle 로 열면 타이틀을 건너뛴다 (테스트용)
  if (location.hash.includes('battle')) app.startBattle('shibuya_test');
  else app.goTitle();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    app.scene.update(dt);
    ctx.setTransform(view.scale * view.dpr, 0, 0, view.scale * view.dpr, 0, 0);
    app.scene.draw(ctx, view);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
