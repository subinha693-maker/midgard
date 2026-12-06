// 타이틀 화면 (1단계: 시험 전투로 바로 들어간다)
YM.TitleView = class TitleView {
  constructor(app) {
    this.app = app;
    this.t = 0;
    this.R = {};
    this.motes = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: YM.util.rand(0.5, 2.2), s: YM.util.rand(0.005, 0.03), ph: Math.random() * 6 }));
  }
  update(dt) { this.t += dt; if (this.resetArmed > 0) this.resetArmed -= dt; }
  pointerDown(x, y) {
    if (YM.util.hit(this.R.start, x, y)) {
      this.app.requestFullscreen();
      this.app.startBattle('shibuya_test');
    } else if (YM.util.hit(this.R.reset, x, y)) {
      // 확인창 대신 두 번 누르기 (일부 환경은 confirm 을 막는다)
      if (this.resetArmed > 0) { YM.storage.reset(); this.resetArmed = 0; }
      else this.resetArmed = 3;
    }
  }
  pointerMove() {}
  pointerUp() {}
  draw(ctx, view) {
    const W = view.W, H = view.H, R = YM.render;
    const g = ctx.createRadialGradient(W / 2, H * 0.4, 20, W / 2, H * 0.4, W * 0.7);
    g.addColorStop(0, '#2a1a5e'); g.addColorStop(0.5, '#120a32'); g.addColorStop(1, '#05030f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const m of this.motes) {
      m.y -= m.s * 0.016; if (m.y < 0) { m.y = 1; m.x = Math.random(); }
      ctx.globalAlpha = 0.3 + Math.sin(this.t * 2 + m.ph) * 0.2;
      ctx.fillStyle = '#a78bff';
      ctx.beginPath(); ctx.arc(m.x * W, m.y * H, m.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // 달 같은 원
    ctx.save();
    ctx.globalAlpha = 0.18 + Math.sin(this.t) * 0.04;
    ctx.strokeStyle = '#c9b3ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(W / 2, H * 0.36, 120, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, H * 0.36, 150 + Math.sin(this.t * 0.7) * 6, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    R.text(ctx, '夢野 換夜', W / 2, H * 0.22, { size: 18, color: '#a996e6', weight: 500 });
    R.text(ctx, '꿈의 격자', W / 2, H * 0.34, { size: 52, color: '#f2eaff', weight: 900, stroke: '#2a1460', strokeWidth: 8 });
    R.text(ctx, '— 시부야 사변 —', W / 2, H * 0.45, { size: 18, color: '#d4c2ff' });
    R.text(ctx, '1단계 프로토타입 · 격자 전투 시험', W / 2, H * 0.52, { size: 13, color: '#8f80c0' });

    this.R.start = { x: W / 2 - 120, y: H * 0.6, w: 240, h: 56 };
    R.button(ctx, this.R.start, '꿈에 들어가기', { size: 20, color1: '#6a40c8', color2: '#2a1460' });

    const st = YM.storage.data.stats;
    const best = st.bestTime != null ? `${st.bestTime}초` : '-';
    R.text(ctx, `전투 ${st.battles}회 · 승리 ${st.wins} · 패배 ${st.losses} · 최단 승리 ${best} · 술식 ${st.skillsCast}회`, W / 2, H * 0.6 + 82, { size: 12, color: '#8f80c0' });
    this.R.reset = { x: W - 110, y: H - 42, w: 100, h: 32 };
    R.button(ctx, this.R.reset, this.resetArmed > 0 ? '한 번 더 누르기' : '기록 지우기', { size: 11, color1: '#2a1a40', color2: '#160c26' });
    R.text(ctx, '주술회전 2차 창작 · 개인용 팬게임', 12, H - 16, { size: 11, color: '#5f5590', align: 'left', weight: 500 });
  }
};
