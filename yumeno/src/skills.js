/*
 * 술식(스킬) 종류.
 * 캐릭터 데이터의 skill.type 이 여기 있는 이름 중 하나를 가리킨다.
 * 함수는 (battle, ally, skill) 을 받고, 발동에 성공하면 true 를 돌려준다.
 * 대상이 없어서 실패하면 false → 게이지가 그대로 남는다.
 *
 * 새 술식을 만들려면 함수 하나를 추가하고 데이터에서 그 이름을 쓰면 된다.
 */
YM.skills = {
  // 흑섬: 단일 대상 큰 일격 + 히트스톱 + 검붉은 번개
  blackFlash(b, a, skill) {
    const targets = b.enemiesInRange(a, skill.range || a.def.range);
    if (!targets.length) return false;
    const t = targets.sort((p, q) => b.distTo(a, p) - b.distTo(a, q))[0];
    const p = b.px(t.rx, t.ry), me = b.px(a.rx, a.ry);
    a.anim.lunge = 1; a.anim.lungeDur = 0.35;
    a.anim.lx = Math.sign(t.rx - a.rx); a.anim.ly = Math.sign(t.ry - a.ry);

    b.hitstop = 0.16;
    b.fx.flash('#000000', 0.18, 0.75);
    b.addTimer(0.02, () => b.fx.flash('#ff2040', 0.35, 0.35), true);
    for (let i = 0; i < 7; i++) {
      const ang = Math.random() * Math.PI * 2, len = 50 + Math.random() * 70;
      b.fx.bolt(p.x, p.y, p.x + Math.cos(ang) * len, p.y + Math.sin(ang) * len, { color: i % 2 ? '#ff2a4d' : '#1a0010', width: 4, life: 0.4, jag: 16 });
    }
    b.fx.bolt(me.x, me.y, p.x, p.y, { color: '#ff3355', width: 5, life: 0.3 });
    b.fx.burst(p.x, p.y, { count: 70, color: ['#ff2a4d', '#ff8090', '#2a0010', '#ffffff'], speed: 520, life: 0.7, size: 4, streak: true });
    b.fx.ring(p.x, p.y, { r1: 120, color: '#ff2a4d', width: 8, life: 0.45 });
    b.fx.ring(p.x, p.y, { r1: 70, color: '#ffffff', width: 3, life: 0.25 });
    b.fx.shake(16);
    b.fx.text(p.x, p.y - 30, '흑섬!', { size: 34, color: '#ff4060', life: 1.0, pop: true, rise: 50 });
    b.damage(t, a.atk * skill.params.mult, { source: a, crit: true, ignoreDef: true });
    return true;
  },

  // 옥견: 범위 안 모든 적에게 피해 + 기절. 그림자 개가 달려간다.
  shadowHounds(b, a, skill) {
    const targets = b.enemiesInRange(a, skill.range || a.def.range);
    if (!targets.length) return false;
    const me = b.px(a.rx, a.ry);
    b.fx.ring(me.x, me.y, { r1: 90, color: '#5a7dff', width: 6, life: 0.5 });
    b.fx.burst(me.x, me.y, { count: 40, color: ['#0b0f2a', '#3b56c9', '#9fb8ff'], speed: 220, life: 0.6, size: 5, additive: false });
    b.fx.shake(7);
    targets.forEach((t, i) => {
      b.addTimer(0.08 + i * 0.07, () => {
        if (t.dead) return;
        const p = b.px(t.rx, t.ry);
        // 그림자 질주 궤적
        const n = 14;
        for (let k = 0; k < n; k++) {
          const f = k / n;
          b.fx.burst(me.x + (p.x - me.x) * f, me.y + (p.y - me.y) * f, { count: 2, color: ['#141a44', '#4d6be0'], speed: 40, life: 0.35, size: 6, additive: false });
        }
        b.fx.burst(p.x, p.y, { count: 26, color: ['#9fb8ff', '#ffffff', '#3b56c9'], speed: 300, life: 0.5, size: 3, streak: true });
        b.fx.ring(p.x, p.y, { r1: 50, color: '#9fb8ff', width: 4, life: 0.35 });
        b.fx.shake(5);
        b.damage(t, a.atk * skill.params.mult, { source: a });
        t.stun = Math.max(t.stun, skill.params.stun);
      });
    });
    return true;
  },

  // 공명: 대상 모두에게 못 → 잠시 뒤 동시 폭발
  resonance(b, a, skill) {
    const targets = b.enemiesInRange(a, skill.range || a.def.range);
    if (!targets.length) return false;
    const me = b.px(a.rx, a.ry);
    a.anim.lunge = 1; a.anim.lungeDur = 0.25;
    targets.forEach((t) => {
      b.projectiles.push({ x: a.rx, y: a.ry, target: t, speed: 16, dmg: 0, color: '#ffd07a', size: 4, onHit: () => { t.marked = 1; } });
    });
    b.fx.burst(me.x, me.y, { count: 20, color: ['#ffd07a', '#ff7ab8'], speed: 200, life: 0.4 });
    b.addTimer(skill.params.delay, () => {
      b.fx.flash('#ff7ab8', 0.2, 0.25);
      b.fx.shake(12);
      for (const t of targets) {
        if (t.dead) continue;
        t.marked = 0;
        const p = b.px(t.rx, t.ry);
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
          b.fx.bolt(p.x, p.y, p.x + Math.cos(ang) * 46, p.y + Math.sin(ang) * 46, { color: '#ffb3e0', width: 2.5, life: 0.3, segments: 4, jag: 6 });
        }
        b.fx.burst(p.x, p.y, { count: 36, color: ['#ff7ab8', '#ffd07a', '#ffffff'], speed: 340, life: 0.6, size: 3.5, streak: true });
        b.fx.ring(p.x, p.y, { r1: 64, color: '#ff7ab8', width: 6, life: 0.4 });
        b.fx.text(p.x, p.y - 26, '공명', { size: 18, color: '#ffb3e0', life: 0.7 });
        b.damage(t, a.atk * skill.params.mult, { source: a, crit: true });
      }
    });
    return true;
  },
};
