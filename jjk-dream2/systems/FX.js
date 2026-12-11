// 흑백 연출: 게임 화면 전체를 흑백으로 바꾸고(캔버스에 CSS 필터),
// 그 위에 놓인 투명 캔버스(#fx)에 색이 남는 것(레케의 눈, 붉은 실, 컷인)을 그린다.
// file:// 로 열면 게임이 캔버스 방식으로 그려져 색 덮기(틴트)가 안 되기 때문에 이렇게 함.
const FX = {
  el: null, ctx: null, items: [], raf: 0,

  canvasRect() { return window.game && game.canvas ? game.canvas.getBoundingClientRect() : null; },

  // #fx 를 게임 캔버스 위에 딱 맞게
  fit() {
    const r = this.canvasRect();
    if (!r) return;
    this.el = this.el || document.getElementById('fx');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (this.el.width !== W || this.el.height !== H) { this.el.width = W; this.el.height = H; }
    Object.assign(this.el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    this.ctx = this.el.getContext('2d');
    // 그리는 좌표 = 게임 화면 좌표 (640×480)
    this.ctx.setTransform(W / SCREEN_W, 0, 0, H / SCREEN_H, 0, 0);
  },

  mono(on) {
    if (window.game && game.canvas) game.canvas.style.filter = on ? 'grayscale(1) contrast(1.15)' : '';
  },

  // 그릴 것 추가: draw(ctx, t) 를 매 프레임 부름. t = 시작부터 지난 초. 끝나면 지움
  add(draw, dur = 1) {
    const it = { draw, start: performance.now(), dur };
    this.items.push(it);
    this.loop();
    return new Promise(r => { it.done = r; });
  },
  clear() { this.items.forEach(i => i.done && i.done()); this.items = []; if (this.ctx) this.ctx.clearRect(0, 0, SCREEN_W, SCREEN_H); },

  loop() {
    if (this.raf) return;
    const step = () => {
      this.fit();
      if (!this.ctx) { this.raf = 0; return; }
      this.ctx.clearRect(0, 0, SCREEN_W, SCREEN_H);
      const now = performance.now();
      this.items = this.items.filter(it => {
        const t = (now - it.start) / 1000;
        if (t >= it.dur) { it.done && it.done(); return false; }
        try { it.draw(this.ctx, t); } catch (e) { console.warn(e); }
        return true;
      });
      if (this.items.length) this.raf = requestAnimationFrame(step);
      else { this.raf = 0; this.ctx.clearRect(0, 0, SCREEN_W, SCREEN_H); }
    };
    this.raf = requestAnimationFrame(step);
  },
};
