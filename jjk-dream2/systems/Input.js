// 키 입력 한곳 모음. 키보드와 핸드폰 화면 버튼(TouchPad 가 키 이벤트를 흉내 냄)을 같은 이름으로 다룬다.
//  이름: up down left right / ok(확인·조사) / cancel(취소·메뉴) / sneak(은신 걸음)
//        takedown(체술 Z) / yuanki(유암귀 X) / debug(F9) / tap(화면을 손가락으로 누름)
const Keys = {
  held: {},
  fresh: new Set(),   // 이번 프레임에 새로 눌린 것 (한 번 쓰면 없어짐)
  MAP: {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Enter: 'ok', NumpadEnter: 'ok', Space: 'ok',
    Escape: 'cancel', Backspace: 'cancel',
    ShiftLeft: 'sneak', ShiftRight: 'sneak',
    KeyZ: 'takedown', KeyX: 'yuanki', F9: 'debug',
  },
  DIRS: ['up', 'down', 'left', 'right'],

  init() {
    window.addEventListener('keydown', e => {
      const n = this.MAP[e.code];
      if (!n) return;
      e.preventDefault();
      if (!e.repeat || this.DIRS.includes(n)) this.fresh.add(n);
      this.held[n] = true;
      Audio.unlock();
    });
    window.addEventListener('keyup', e => { const n = this.MAP[e.code]; if (n) this.held[n] = false; });
    window.addEventListener('blur', () => { this.held = {}; });
    // 처음 손가락·마우스로 누를 때 소리를 켬 (브라우저 규칙)
    window.addEventListener('pointerdown', () => Audio.unlock(), { capture: true });
  },

  isHeld(n) { return !!this.held[n]; },
  // 새로 눌렸으면 참 (그리고 써 버림)
  take(...names) {
    for (const n of names) if (this.fresh.has(n)) { this.fresh.delete(n); return true; }
    return false;
  },
  peek(n) { return this.fresh.has(n); },
  clear() { this.fresh.clear(); },
  // 지금 누르고 있는 방향 (마지막에 누른 쪽 우선은 하지 않음: 위·아래·왼·오 순서)
  dirHeld() { return this.DIRS.find(d => this.held[d]) || null; },
};
Keys.init();
