// 유암귀 쿨타임 시계.
//  · 게임 안 시간으로 yuankiCooldownSec(420초 = 7분)
//  · 게임 안 시간은 실제보다 gameTimeScale 배 빠르게 흐름 (7 → 실제 1분이면 다 참)
//  · 잠입 중에만 흐르고, 일시정지·대사·컷신 중엔 멈춤 (StageScene 이 tick 을 부름)
//  · 전투 중엔 레케의 차례가 올 때마다 battleTurnSec(30초)씩 줄어듦
const Cooldown = {
  remain: 0,
  listeners: [],

  reset() { this.remain = 0; },
  ready() { return this.remain <= 0; },
  start() { this.remain = DATA.config.yuankiCooldownSec; },
  fullReset() { const was = this.remain > 0; this.remain = 0; if (was) this.fireReady(); },

  tick(realSec) {
    if (this.remain <= 0) return;
    this.remain -= realSec * DATA.config.gameTimeScale;
    if (this.remain <= 0) { this.remain = 0; this.fireReady(); }
  },
  battleTurn() {
    if (this.remain <= 0) return false;
    this.remain -= DATA.config.battleTurnSec;
    if (this.remain <= 0) { this.remain = 0; this.fireReady(); return true; }
    return false;
  },
  fireReady() { Audio.sfx('ready'); this.listeners.forEach(f => f()); },
  onReady(f) { this.listeners.push(f); },

  // "7:00" 꼴 (게임 안 시간)
  text() {
    const s = Math.ceil(this.remain);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  },
  // 전투 중 남은 턴 수
  turnsLeft() { return Math.ceil(this.remain / DATA.config.battleTurnSec); },
};
