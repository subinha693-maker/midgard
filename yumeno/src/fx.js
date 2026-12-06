// 파티클, 화면 흔들림, 떠오르는 글자, 번개, 화면 번쩍임.
// 좌표는 모두 화면 픽셀(논리 좌표).
YM.FX = class FX {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.texts = [];
    this.bolts = [];
    this.flashes = [];
    this.shakeMag = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  shake(m) { this.shakeMag = Math.max(this.shakeMag, m); }

  burst(x, y, o = {}) {
    const n = o.count || 12;
    for (let i = 0; i < n; i++) {
      const a = (o.angle != null ? o.angle : 0) + (o.spread != null ? (Math.random() - 0.5) * o.spread : Math.random() * Math.PI * 2);
      const sp = (o.speed || 160) * (0.35 + Math.random() * 0.9);
      const life = (o.life || 0.5) * (0.6 + Math.random() * 0.6);
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life, max: life, size: (o.size || 3) * (0.6 + Math.random() * 0.8),
        color: Array.isArray(o.color) ? YM.util.choice(o.color) : (o.color || '#fff'),
        gravity: o.gravity || 0, drag: o.drag != null ? o.drag : 2.5,
        add: o.additive !== false, streak: !!o.streak,
      });
    }
  }

  ring(x, y, o = {}) {
    this.rings.push({ x, y, r0: o.r0 || 4, r1: o.r1 || 60, life: o.life || 0.4, max: o.life || 0.4, color: o.color || '#fff', width: o.width || 4 });
  }

  text(x, y, str, o = {}) {
    this.texts.push({ x, y, str, life: o.life || 0.8, max: o.life || 0.8, color: o.color || '#fff', size: o.size || 16, rise: o.rise != null ? o.rise : 36, pop: !!o.pop });
  }

  // 지그재그 번개
  bolt(x1, y1, x2, y2, o = {}) {
    const pts = [];
    const seg = o.segments || 8;
    const jag = o.jag || 14;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const off = i === 0 || i === seg ? 0 : (Math.random() - 0.5) * jag * 2;
      const nx = -(y2 - y1), ny = x2 - x1;
      const len = Math.hypot(nx, ny) || 1;
      pts.push([x1 + (x2 - x1) * t + nx / len * off, y1 + (y2 - y1) * t + ny / len * off]);
    }
    this.bolts.push({ pts, life: o.life || 0.25, max: o.life || 0.25, color: o.color || '#fff', width: o.width || 3 });
  }

  flash(color, life = 0.25, alpha = 0.6) { this.flashes.push({ color, life, max: life, alpha }); }

  update(dt) {
    for (const p of this.particles) {
      p.life -= dt;
      p.vx -= p.vx * p.drag * dt;
      p.vy -= p.vy * p.drag * dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const arr of [this.rings, this.texts, this.bolts, this.flashes]) for (const o of arr) o.life -= dt;
    this.rings = this.rings.filter((o) => o.life > 0);
    this.texts = this.texts.filter((o) => o.life > 0);
    this.bolts = this.bolts.filter((o) => o.life > 0);
    this.flashes = this.flashes.filter((o) => o.life > 0);

    this.shakeMag = Math.max(0, this.shakeMag - dt * 40 - this.shakeMag * dt * 5);
    this.shakeX = (Math.random() - 0.5) * 2 * this.shakeMag;
    this.shakeY = (Math.random() - 0.5) * 2 * this.shakeMag;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const r of this.rings) {
      const t = 1 - r.life / r.max;
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.width * (1 - t * 0.7);
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * YM.util.easeOut(t), 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const p of this.particles) {
      const a = p.life / p.max;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.streak) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + a * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const b of this.bolts) {
      const a = b.life / b.max;
      for (const [w, al] of [[b.width * 3, 0.25], [b.width, 1]]) {
        ctx.globalAlpha = a * al;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = w;
        ctx.beginPath();
        b.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
      }
    }
    ctx.restore();

    for (const t of this.texts) {
      const k = 1 - t.life / t.max;
      const scale = t.pop ? 1 + Math.max(0, 0.6 - k * 4) : 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, t.life / t.max * 2.5);
      ctx.translate(t.x, t.y - t.rise * YM.util.easeOut(k));
      ctx.scale(scale, scale);
      YM.render.text(ctx, t.str, 0, 0, { size: t.size, color: t.color, stroke: 'rgba(12,4,30,0.95)', strokeWidth: 4, weight: 800 });
      ctx.restore();
    }
  }

  // 화면 전체 번쩍임 (흔들림과 관계없이 덮는다)
  drawFlashes(ctx, W, H) {
    for (const f of this.flashes) {
      ctx.globalAlpha = (f.life / f.max) * f.alpha;
      ctx.fillStyle = f.color;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.globalAlpha = 1;
  }
};
