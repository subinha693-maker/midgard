// 그리기 도구. 캐릭터/적 모양은 drawSprite 한 곳에서만 그린다.
// → 나중에 그림으로 바꿀 때 sprite.image 만 채우면 된다.
YM.render = {
  roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },

  text(ctx, str, x, y, opt = {}) {
    ctx.font = `${opt.weight || 600} ${opt.size || 14}px ${YM.render.FONT}`;
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.baseline || 'middle';
    if (opt.stroke) {
      ctx.lineWidth = opt.strokeWidth || 3;
      ctx.strokeStyle = opt.stroke;
      ctx.lineJoin = 'round';
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = opt.color || '#fff';
    ctx.fillText(str, x, y);
  },

  FONT: '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif',

  // 버튼: rect = {x,y,w,h}
  button(ctx, r, label, opt = {}) {
    const R = YM.render;
    ctx.save();
    ctx.globalAlpha = opt.disabled ? 0.4 : 1;
    const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    g.addColorStop(0, opt.color1 || '#3b2a73');
    g.addColorStop(1, opt.color2 || '#1d1442');
    R.roundRect(ctx, r.x, r.y, r.w, r.h, opt.radius || 10);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = opt.border || 'rgba(190,160,255,0.7)';
    ctx.stroke();
    R.text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 1, { size: opt.size || 16, color: opt.textColor || '#efe6ff', weight: 700 });
    ctx.restore();
  },

  // 캐릭터/적 그리기. r = 반지름(px)
  drawSprite(ctx, sprite, x, y, r, opt = {}) {
    const img = YM.assets.get(sprite.image);
    ctx.save();
    if (opt.alpha != null) ctx.globalAlpha *= opt.alpha;
    if (img) {
      const s = r * 2.2;
      ctx.drawImage(img, x - s / 2, y - s / 2 - r * 0.15, s, s);
    } else {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1);
      g.addColorStop(0, sprite.accent || '#fff');
      g.addColorStop(0.35, sprite.color);
      g.addColorStop(1, shade(sprite.color, -0.55));
      ctx.fillStyle = g;
      ctx.strokeStyle = sprite.accent || '#fff';
      ctx.lineWidth = 2;
      shapePath(ctx, sprite.shape, x, y, r);
      ctx.fill();
      ctx.stroke();
      if (sprite.shape === 'diamond') {
        // 저주령의 눈
        ctx.fillStyle = '#ffe3ff';
        ctx.beginPath(); ctx.ellipse(x, y - r * 0.08, r * 0.34, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1a0624';
        ctx.beginPath(); ctx.arc(x + (opt.look || 0) * r * 0.12, y - r * 0.08, r * 0.12, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (opt.flash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, opt.flash * 6) * 0.8;
      ctx.fillStyle = '#ffffff';
      shapePath(ctx, sprite.shape, x, y, r);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    if (opt.label !== false) {
      YM.render.text(ctx, sprite.label, x, y + r + 9, { size: 12, color: '#f4eeff', stroke: 'rgba(10,5,30,0.9)', strokeWidth: 3, weight: 700 });
    }
  },

  bar(ctx, x, y, w, h, ratio, color, back = 'rgba(0,0,0,0.6)') {
    ctx.fillStyle = back;
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w * Math.max(0, Math.min(1, ratio)), h);
  },
};

function shapePath(ctx, shape, x, y, r) {
  ctx.beginPath();
  if (shape === 'diamond') {
    ctx.moveTo(x, y - r * 1.1); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r * 1.1); ctx.lineTo(x - r, y); ctx.closePath();
  } else if (shape === 'hex') {
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 6 + i * Math.PI / 3;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
  } else if (shape === 'square') {
    ctx.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
  } else {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
}

// #rrggbb 색을 밝게(+)/어둡게(-)
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((f - r) * p + r); g = Math.round((f - g) * p + g); b = Math.round((f - b) * p + b);
  return `rgb(${r},${g},${b})`;
}
YM.render.shade = shade;
