// 그림 파일이 없는 것을 도형으로 그린다 (대체 그림).
//  · 주령 그림: 악몽 주령(아이 그림처럼 삐뚤빼뚤), 마당 주령 3종, 조문객, 몽식귀·분신 — 필드용과 전투용(bt_)
//  · 풍경 그림: 회전목마 꿈 / 507호 / 장례식장 / 폐허 신주쿠 / 바랜 교실 — 겹친 꿈(overlay)과 꿈 조각(fragment)에 씀
// 진짜 그림이 생기면 data/assets.js 의 planned 에 적힌 이름으로 넣고 battlers·fragments 로 옮기면 그쪽을 씀.
const Art = {
  // 주령 그림 { 키: [그릴 함수, 필드 너비, 높이, 전투 너비, 높이] }
  CREATURES: {
    nightmare: ['nightmare', 40, 58, 190, 250],
    nightmare_small: ['clinger', 30, 34, 120, 140],
    nm_soldier: ['soldier', 38, 60, 180, 260],
    nm_dog: ['dog', 56, 46, 250, 200],
    nm_child: ['child', 30, 46, 150, 220],
    nm_mourner: ['mourner', 34, 58, 170, 250],
    mushokki: ['mushokki', 128, 92, 340, 250],
    mushokki_clone: ['clone', 30, 66, 130, 270],
  },

  makeTextures(scene) {
    for (const [key, [fn, w, h, bw, bh]] of Object.entries(this.CREATURES)) {
      for (const [k, W, H] of [[key, w, h], ['bt_' + key, bw, bh]]) {
        if (scene.textures.exists(k)) continue;   // 진짜 그림이 이미 있으면 그쪽
        const ct = scene.textures.createCanvas(k, W, H), c = ct.getContext();
        c.save(); c.scale(W / 100, H / 100);
        try { this.creature[fn].call(this, c, W / H); } catch (e) { console.warn(e); }
        c.restore();
        ct.refresh();
      }
    }
  },

  // 삐뚤빼뚤한 선 (크레파스 느낌)
  scribble(c, pts, color, width, jit = 1.2, seed = 1) {
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let pass = 0; pass < 2; pass++) {
      c.beginPath();
      pts.forEach(([x, y], i) => {
        const jx = Math.sin(i * 12.9898 + seed * 78.233 + pass) * jit, jy = Math.cos(i * 4.1414 + seed * 3.7 + pass) * jit;
        if (i) c.lineTo(x + jx, y + jy); else c.moveTo(x + jx, y + jy);
      });
      c.stroke();
    }
  },
  blob(c, x, y, rx, ry, color, n = 14, wob = 0.12, seed = 1) {
    c.fillStyle = color; c.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2, k = 1 + Math.sin(a * 3 + seed) * wob + Math.cos(a * 5 + seed * 2) * wob * 0.6;
      const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k;
      if (i) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  },
  smile(c, x, y, w, h) {
    c.fillStyle = '#f4f0e8'; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y + h * 2, x + w / 2, y); c.quadraticCurveTo(x, y + h * 0.7, x - w / 2, y); c.fill();
    c.strokeStyle = '#1a0a0a'; c.lineWidth = 1;
    for (let i = 1; i < 6; i++) { const tx = x - w / 2 + w * i / 6; c.beginPath(); c.moveTo(tx, y + h * 0.3); c.lineTo(tx, y + h * 0.9); c.stroke(); }
  },

  creature: {
    // 병동 악몽 주령: 아이가 그린 검은 형체, 너무 긴 손, 너무 큰 웃는 입
    nightmare(c) {
      this.blob(c, 50, 58, 22, 30, '#0c0a10', 16, 0.14, 2);
      this.blob(c, 50, 28, 20, 18, '#0c0a10', 12, 0.1, 5);
      this.scribble(c, [[32, 50], [20, 62], [10, 78], [6, 96]], '#0c0a10', 5, 1.5, 3);
      this.scribble(c, [[68, 50], [80, 64], [90, 80], [95, 97]], '#0c0a10', 5, 1.5, 4);
      for (const f of [-4, 0, 4]) { this.scribble(c, [[6, 96], [2 + f, 100]], '#0c0a10', 2); this.scribble(c, [[95, 97], [98 + f, 100]], '#0c0a10', 2); }
      c.fillStyle = '#fff'; c.fillRect(40, 22, 6, 6); c.fillRect(55, 21, 6, 7);
      this.smile(c, 50, 33, 30, 7);
      this.scribble(c, [[40, 86], [38, 99]], '#0c0a10', 4); this.scribble(c, [[60, 86], [62, 99]], '#0c0a10', 4);
    },
    clinger(c) {
      this.blob(c, 50, 50, 30, 34, '#0c0a10', 14, 0.16, 7);
      this.scribble(c, [[24, 40], [10, 60], [20, 86], [40, 94]], '#0c0a10', 5, 1.4, 2);
      this.scribble(c, [[76, 40], [92, 60], [82, 86], [60, 94]], '#0c0a10', 5, 1.4, 3);
      c.fillStyle = '#fff'; c.fillRect(38, 34, 6, 6); c.fillRect(56, 34, 6, 6);
      this.smile(c, 50, 48, 32, 8);
    },
    // 낡은 군복 형체
    soldier(c) {
      this.blob(c, 50, 60, 20, 30, '#2a2a1a', 12, 0.08, 1);
      c.fillStyle = '#3a3a22'; c.fillRect(32, 40, 36, 34);
      c.fillStyle = '#1a1a10'; c.fillRect(30, 72, 40, 4);
      this.blob(c, 50, 24, 13, 14, '#151510', 10, 0.06, 4);
      c.fillStyle = '#2e2e1c'; c.beginPath(); c.ellipse(50, 14, 18, 6, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#000'; c.fillRect(42, 22, 16, 5);
      c.fillStyle = '#c0182a'; c.fillRect(44, 23, 3, 3); c.fillRect(53, 23, 3, 3);
      this.scribble(c, [[40, 76], [38, 99]], '#151510', 6); this.scribble(c, [[60, 76], [62, 99]], '#151510', 6);
      this.scribble(c, [[32, 44], [22, 70]], '#2a2a1a', 6); this.scribble(c, [[68, 44], [78, 70]], '#2a2a1a', 6);
    },
    // 머리가 셋 달린 개
    dog(c) {
      this.blob(c, 52, 62, 30, 18, '#120c0c', 12, 0.1, 3);
      for (const [hx, hy, s] of [[22, 40, 1], [48, 30, 2], [76, 40, 3]]) {
        this.blob(c, hx, hy, 12, 10, '#120c0c', 10, 0.1, s);
        c.fillStyle = '#ff3040'; c.fillRect(hx - 5, hy - 3, 3, 3); c.fillRect(hx + 2, hy - 3, 3, 3);
        c.fillStyle = '#e8e0d0'; for (let i = 0; i < 4; i++) c.fillRect(hx - 6 + i * 3, hy + 5, 2, 3);
      }
      for (const lx of [30, 42, 62, 74]) this.scribble(c, [[lx, 74], [lx - 2, 99]], '#120c0c', 5);
    },
    // 얼굴 없는 아이
    child(c) {
      this.blob(c, 50, 64, 18, 24, '#1a1418', 12, 0.08, 6);
      this.blob(c, 50, 28, 17, 18, '#d8d0c8', 12, 0.03, 2);
      c.fillStyle = '#1a1418'; c.beginPath(); c.ellipse(50, 18, 19, 10, 0, Math.PI, Math.PI * 2); c.fill();
      this.scribble(c, [[42, 86], [42, 99]], '#1a1418', 5); this.scribble(c, [[58, 86], [58, 99]], '#1a1418', 5);
      this.scribble(c, [[34, 52], [26, 74]], '#1a1418', 4); this.scribble(c, [[66, 52], [74, 74]], '#1a1418', 4);
    },
    // 장례식장 조문객 (검은 상복, 얼굴 없음)
    mourner(c) {
      c.fillStyle = '#08080c'; c.beginPath(); c.moveTo(50, 30); c.lineTo(76, 99); c.lineTo(24, 99); c.closePath(); c.fill();
      this.blob(c, 50, 22, 13, 15, '#d4d0cc', 10, 0.03, 1);
      c.fillStyle = '#08080c'; c.fillRect(36, 8, 28, 8);
      c.fillStyle = '#f8f8f8'; c.fillRect(46, 36, 8, 10);
    },
    // 몽식귀: 수십 개의 이불을 덧대 기운 몸, 떠오르는 사람 얼굴들, 늘어진 혀
    mushokki(c) {
      const quilt = ['#3a2a3a', '#4a3040', '#2a2a40', '#503a2a', '#3a4030', '#2e2238'];
      this.blob(c, 50, 46, 46, 36, '#1a1018', 20, 0.08, 4);
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39, r = 8 + (i * 37 % 30);
        const x = 50 + Math.cos(a) * r * 1.2, y = 46 + Math.sin(a) * r * 0.8;
        c.fillStyle = quilt[i % quilt.length]; c.fillRect(x - 7, y - 6, 14, 12);
        c.strokeStyle = '#c8b8a0'; c.lineWidth = 0.6; c.setLineDash([1.5, 1.5]); c.strokeRect(x - 7, y - 6, 14, 12); c.setLineDash([]);
      }
      for (const [fx, fy, m] of [[30, 38, 0], [52, 30, 1], [70, 44, 2], [42, 58, 1], [62, 60, 0]]) {
        c.fillStyle = 'rgba(220,206,196,0.85)'; c.beginPath(); c.ellipse(fx, fy, 6, 7.5, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#200a0a'; c.fillRect(fx - 3.5, fy - 2, 2, 1.5); c.fillRect(fx + 1.5, fy - 2, 2, 1.5);
        c.beginPath(); c.ellipse(fx, fy + 3, m === 1 ? 2.5 : 1.5, m === 1 ? 2.5 : 1, 0, 0, Math.PI * 2); c.fill();
      }
      this.scribble(c, [[50, 76], [52, 86], [48, 94], [51, 100]], '#6a1020', 4, 0.8, 5);
    },
    // 분신: 키 큰 그림자, 눈 대신 감긴 눈꺼풀
    clone(c) {
      const g = c.createLinearGradient(0, 0, 0, 100);
      g.addColorStop(0, 'rgba(10,6,14,0.95)'); g.addColorStop(1, 'rgba(10,6,14,0.55)');
      c.fillStyle = g; c.beginPath(); c.moveTo(50, 4); c.quadraticCurveTo(82, 20, 72, 99); c.lineTo(28, 99); c.quadraticCurveTo(18, 20, 50, 4); c.fill();
      c.strokeStyle = '#e8dcd0'; c.lineWidth = 2.2;
      for (const ex of [38, 62]) { c.beginPath(); c.arc(ex, 22, 7, 0.15, Math.PI - 0.15); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(ex - 5 + i * 5, 28); c.lineTo(ex - 6 + i * 6, 31); c.stroke(); } }
    },
  },

  // ───────── 풍경 (겹친 꿈·꿈 조각) ─────────
  // o = { t: 시작부터 초, st: 상태가 바뀐 뒤 초, state }
  paint(kind, ctx, W, H, o = {}) {
    const f = this.scenes[kind];
    if (!f) { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#aaa'; ctx.font = '14px sans-serif'; ctx.fillText(kind, 10, 20); return; }
    ctx.save(); f.call(this, ctx, W, H, o); ctx.restore();
  },
  scenes: {
    // 밤의 놀이공원. 회전목마, 하나씩 켜지는 전구, 맨발의 마이코, 화면 가장자리의 붉은 드레스 자락
    carousel(c, W, H, o) {
      const t = o.t || 0, spin = o.state === 'spin' || o.state === 'burst' ? (o.st || 0) : 0, burst = o.state === 'burst';
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0a0624'); sky.addColorStop(1, '#3a1a3a');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,230,${0.3 + 0.3 * Math.sin(i + t * 2)})`; c.fillRect((i * 97) % W, (i * 53) % (H * 0.5), 1.5, 1.5); }
      const cx = W * 0.5, base = H * 0.82, rw = W * 0.3;
      c.fillStyle = '#20141e'; c.fillRect(0, base, W, H - base);
      // 지붕
      c.fillStyle = '#c0283a'; c.beginPath(); c.moveTo(cx - rw * 1.1, H * 0.3); c.lineTo(cx, H * 0.08); c.lineTo(cx + rw * 1.1, H * 0.3); c.closePath(); c.fill();
      c.fillStyle = '#f0e0c0'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(cx - rw * 1.1 + i * rw * 0.275, H * 0.3); c.lineTo(cx, H * 0.08); c.lineTo(cx - rw * 1.1 + (i + 0.5) * rw * 0.275, H * 0.3); c.fill(); }
      c.fillStyle = '#6a3a20'; c.fillRect(cx - rw, H * 0.3, rw * 2, H * 0.05);
      // 전구 (하나씩 켜짐 / 터짐)
      const lit = Math.min(14, Math.floor(t * 4));
      for (let i = 0; i < 14; i++) {
        const bx = cx - rw + i * rw * 2 / 13, by = H * 0.33;
        const on = !burst && i < lit;
        c.fillStyle = on ? ['#ffe080', '#ff8aa0', '#a0e0ff'][i % 3] : '#3a3030';
        c.beginPath(); c.arc(bx, by, on ? 3.5 : 2.5, 0, Math.PI * 2); c.fill();
        if (burst && (o.st || 0) < 0.6) { c.strokeStyle = `rgba(255,240,200,${1 - (o.st || 0) / 0.6})`; c.lineWidth = 1; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(k * 1.6 + i) * 10, by + Math.sin(k * 1.6 + i) * 10); c.stroke(); } }
      }
      // 기둥과 목마
      c.fillStyle = '#d8c090'; c.fillRect(cx - 3, H * 0.35, 6, base - H * 0.35);
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2 + spin * 1.2, px = cx + Math.sin(a) * rw * 0.85, depth = Math.cos(a);
        if (depth < -0.3) continue;
        const py = H * 0.6 + Math.sin(spin * 4 + i) * 4;
        c.fillStyle = '#c8b080'; c.fillRect(px - 1, H * 0.35, 2, py - H * 0.35);
        c.fillStyle = ['#f4f0f0', '#e8c8d8', '#f0e0b0', '#d0e0f0', '#f4f0f0'][i];
        c.beginPath(); c.ellipse(px, py, 16, 8, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(px + 13, py - 9, 6, 9, -0.4, 0, Math.PI * 2); c.fill();
        c.fillRect(px - 12, py + 4, 3, 12); c.fillRect(px + 9, py + 4, 3, 12);
        if (i === 2 && o.state !== 'empty') { c.fillStyle = '#d0102a'; c.fillRect(px + 8, py - 6, 4, 5); }   // 빨간 리본
      }
      // 꿈속의 마이코 (맨발, 누군가의 손을 잡고 웃음) — 돌기 시작하면 목마 위로
      if (o.state === 'empty') return;   // 스테이지 3: 아무도 없는 회전목마 (마이코·드레스 없음)
      if (o.state !== 'burst') {
        const mx = o.state === 'spin' ? cx + Math.sin(spin * 1.2 + 1.2) * rw * 0.85 : W * 0.22, my = o.state === 'spin' ? H * 0.5 : H * 0.62;
        c.fillStyle = '#f2e6da'; c.beginPath(); c.ellipse(mx, my - 22, 6, 7, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#4a2a20'; c.beginPath(); c.ellipse(mx, my - 26, 7, 6, 0, Math.PI, Math.PI * 2); c.fill(); c.fillRect(mx - 7, my - 26, 3, 14);
        c.fillStyle = '#eae8f0'; c.beginPath(); c.moveTo(mx - 7, my - 14); c.lineTo(mx + 7, my - 14); c.lineTo(mx + 10, my + 12); c.lineTo(mx - 10, my + 12); c.fill();
        c.fillStyle = '#f2e6da'; c.fillRect(mx - 5, my + 12, 3, 9); c.fillRect(mx + 2, my + 12, 3, 9);
        c.strokeStyle = '#f2e6da'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx - 7, my - 10); c.lineTo(mx - 20, my - 2); c.stroke();
      }
      // 붉은 드레스 자락과 레이스 소매 (화면 가장자리)
      const sway = Math.sin(t * 1.5) * 4;
      c.fillStyle = '#9a0c22'; c.beginPath(); c.moveTo(0, H * 0.4); c.quadraticCurveTo(W * 0.06 + sway, H * 0.6, W * 0.09 + sway, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#c81a34'; c.beginPath(); c.moveTo(0, H * 0.48); c.quadraticCurveTo(W * 0.04 + sway, H * 0.65, W * 0.05 + sway, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#f4ecec'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(W * 0.1 + sway, H * 0.56 + i * 4, 3, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#9a0c22'; c.fillRect(0, H * 0.53, W * 0.1 + sway, 10);
      c.fillStyle = '#f2e6da'; c.fillRect(W * 0.1 + sway, H * 0.55, 8, 6);
    },
    // 병원 507호 (문 너머로 비침)
    room507(c, W, H) {
      c.fillStyle = '#2a1e16'; c.fillRect(0, 0, W, H);
      const g = c.createRadialGradient(W * 0.5, H * 0.4, 5, W * 0.5, H * 0.4, W * 0.7); g.addColorStop(0, 'rgba(255,170,90,0.75)'); g.addColorStop(1, 'rgba(255,140,60,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8e4dc'; c.fillRect(W * 0.2, H * 0.5, W * 0.6, H * 0.22);
      c.fillStyle = '#b8c8d8'; c.fillRect(W * 0.2, H * 0.48, W * 0.18, H * 0.1);
      c.fillStyle = '#8a9aa8'; c.fillRect(W * 0.2, H * 0.72, 4, H * 0.12); c.fillRect(W * 0.8 - 4, H * 0.72, 4, H * 0.12);
      c.fillStyle = '#f4f0e8'; for (let i = 0; i < 4; i++) { const x = W * 0.25 + i * 16, y = H * 0.18; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y - 6); c.lineTo(x + 12, y + 2); c.closePath(); c.fill(); }
      c.fillStyle = '#d0102a'; c.fillRect(W * 0.62, H * 0.56, 8, 3);
    },
    // 장례식장: 얼굴 없이 빈 영정
    funeral(c, W, H, o) {
      c.fillStyle = '#121014'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8e4e0'; for (let i = 0; i < 3; i++) { const x = W * (0.22 + i * 0.22); c.fillRect(x, H * 0.18, W * 0.14, H * 0.24); c.fillStyle = '#121014'; c.fillRect(x + 3, H * 0.18 + 3, W * 0.14 - 6, H * 0.24 - 6); c.fillStyle = '#d8d4d0'; c.fillRect(x + 6, H * 0.18 + 6, W * 0.14 - 12, H * 0.24 - 12); c.fillStyle = '#e8e4e0'; }
      c.fillStyle = '#f0f0f0'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(W * 0.1 + i * W * 0.028, H * 0.5 + Math.sin(i) * 4, 5, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#3a2a20'; c.fillRect(W * 0.15, H * 0.56, W * 0.7, H * 0.08);
      for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(200,200,210,${0.18 + 0.05 * i})`; c.beginPath(); c.ellipse(W * (0.3 + i * 0.12) + Math.sin((o.t || 0) + i) * 6, H * (0.4 - i * 0.05), 30, 10, 0, 0, Math.PI * 2); c.fill(); }
    },
    // 무너진 신주쿠, 하늘의 커다란 손
    shinjuku(c, W, H) {
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2a0a10'); sky.addColorStop(1, '#5a3020');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) { const x = i * W / 9, h = H * (0.3 + (i * 37 % 40) / 100); c.fillStyle = '#18100e'; c.beginPath(); c.moveTo(x, H); c.lineTo(x, H - h); c.lineTo(x + W / 18, H - h - 10 + (i % 3) * 8); c.lineTo(x + W / 9 - 4, H - h + 14); c.lineTo(x + W / 9 - 4, H); c.fill(); }
      c.fillStyle = 'rgba(0,0,0,0.65)';
      c.beginPath(); c.ellipse(W * 0.55, H * 0.22, W * 0.2, H * 0.12, -0.2, 0, Math.PI * 2); c.fill();
      for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(W * 0.38 + i * W * 0.07, H * 0.1 - (i === 0 ? -8 : 0), W * 0.025, H * 0.12, -0.1, 0, Math.PI * 2); c.fill(); }
    },
    // 색이 바랜 6월의 교실. 책상 넷, 같은 얼굴의 소년 둘, 다리 꼰 쪽 손목에 빨간 리본 (state "look": 고개를 돌림)
    classroom(c, W, H, o) {
      c.fillStyle = '#cbbfa6'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8dcc0'; for (let i = 0; i < 3; i++) c.fillRect(W * 0.62 + i * W * 0.12, H * 0.08, W * 0.1, H * 0.34);
      const sun = c.createLinearGradient(W, 0, W * 0.4, H); sun.addColorStop(0, 'rgba(255,240,200,0.55)'); sun.addColorStop(1, 'rgba(255,240,200,0)');
      c.fillStyle = sun; c.fillRect(0, 0, W, H);
      c.fillStyle = '#4a5a4a'; c.fillRect(W * 0.05, H * 0.1, W * 0.4, H * 0.22);
      c.fillStyle = '#a89a80'; c.fillRect(0, H * 0.62, W, H * 0.38);
      // 책상 넷
      for (let i = 0; i < 4; i++) { const x = W * (0.1 + i * 0.2), y = H * 0.6; c.fillStyle = '#8a6a48'; c.fillRect(x, y, W * 0.13, H * 0.05); c.fillStyle = '#5a4a3a'; c.fillRect(x + 4, y + H * 0.05, 3, H * 0.12); c.fillRect(x + W * 0.13 - 7, y + H * 0.05, 3, H * 0.12); }
      // 소년 둘 (창가 맨 뒷자리와 그 옆자리)
      const boy = (x, cross, look) => {
        const y = H * 0.42;
        c.fillStyle = '#26262e'; c.fillRect(x - 13, y + 14, 26, 30);                               // 제복
        c.fillStyle = '#e4d6c4'; c.beginPath(); c.ellipse(x, y, 11, 13, 0, 0, Math.PI * 2); c.fill(); // 얼굴
        c.fillStyle = '#16161a';                                                                      // 뻗친 머리
        c.beginPath(); c.moveTo(x - 13, y - 2); for (let i = 0; i <= 8; i++) c.lineTo(x - 13 + i * 3.3, y - 14 - (i % 2 ? 10 : 2)); c.lineTo(x + 13, y - 2); c.fill();
        if (look) { c.fillStyle = '#1a1a20'; c.fillRect(x - 6, y - 1, 3, 2); c.fillRect(x + 3, y - 1, 3, 2); c.strokeStyle = '#6a3a30'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 3, y + 6); c.quadraticCurveTo(x + 1, y + 7, x + 4, y + 5); c.stroke(); }
        else { c.fillStyle = '#16161a'; c.fillRect(x - 11, y - 4, 22, 4); }
        c.fillStyle = '#26262e';
        if (cross) { c.fillRect(x - 10, y + 44, 30, 7); c.fillRect(x + 14, y + 44, 6, 20); }
        else { c.fillRect(x - 10, y + 44, 8, 22); c.fillRect(x + 2, y + 44, 8, 22); }
        if (cross) { c.fillStyle = '#e4d6c4'; c.fillRect(x - 18, y + 30, 6, 5); c.fillStyle = '#d0102a'; c.fillRect(x - 18, y + 27, 6, 3); }
      };
      boy(W * 0.86, false, false);
      boy(W * 0.66, true, o.state === 'look');
      // 바랜 톤
      c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(128,128,128,0.6)'; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = 'rgba(160,130,90,0.18)'; c.fillRect(0, 0, W, H);
      // 리본만은 색이 남음
      c.fillStyle = '#e0142a'; c.fillRect(W * 0.66 - 18, H * 0.42 + 27, 6, 3);
    },
    // 계단 벽의 크레파스 낙서 (꽃, 해, 웃는 얼굴)
    crayon(c, W, H, o) {
      const a = 0.25 + 0.25 * Math.sin((o.t || 0) * 1.3);
      c.globalAlpha = a;
      this.scribble(c, [[W * 0.2, H * 0.3], [W * 0.25, H * 0.2], [W * 0.3, H * 0.3], [W * 0.25, H * 0.4], [W * 0.2, H * 0.3]], '#ff7a9a', 3);
      c.strokeStyle = '#ffb040'; c.lineWidth = 3; c.beginPath(); c.arc(W * 0.7, H * 0.3, 14, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 8; i++) this.scribble(c, [[W * 0.7 + Math.cos(i) * 18, H * 0.3 + Math.sin(i) * 18], [W * 0.7 + Math.cos(i) * 26, H * 0.3 + Math.sin(i) * 26]], '#ffb040', 2);
      c.strokeStyle = '#60c0ff'; c.beginPath(); c.arc(W * 0.48, H * 0.65, 16, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(W * 0.48, H * 0.67, 9, 0.2, Math.PI - 0.2); c.stroke();
      c.globalAlpha = 1;
    },
  },
};
