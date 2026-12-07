// 핸드폰·태블릿용 화면 버튼 (방향 패드 + 확인 / 취소 / 달리기)
// 손가락 입력을 키보드 입력으로 바꿔 게임에 넘긴다. 키보드가 있는 컴퓨터에서는 나오지 않음.
// 주소 끝에 #touch 를 붙이면 컴퓨터에서도 보임
const TouchPad = {
  KEYS: {
    up:     { code: 'ArrowUp',    key: 'ArrowUp',    keyCode: 38 },
    down:   { code: 'ArrowDown',  key: 'ArrowDown',  keyCode: 40 },
    left:   { code: 'ArrowLeft',  key: 'ArrowLeft',  keyCode: 37 },
    right:  { code: 'ArrowRight', key: 'ArrowRight', keyCode: 39 },
    ok:     { code: 'Enter',      key: 'Enter',      keyCode: 13 },
    cancel: { code: 'Escape',     key: 'Escape',     keyCode: 27 },
    dash:   { code: 'ShiftLeft',  key: 'Shift',      keyCode: 16 },
  },

  wanted() {
    if (location.hash === '#touch') return true;
    return ('ontouchstart' in window) || navigator.maxTouchPoints > 0 ||
           (window.matchMedia && matchMedia('(pointer: coarse)').matches);
  },

  send(type, name, repeat = false) {
    const k = this.KEYS[name];
    const e = new KeyboardEvent(type, { code: k.code, key: k.key, repeat, bubbles: true, cancelable: true });
    // Phaser 는 keyCode 로 키를 구분하는데, 만든 이벤트에는 keyCode 가 0 이라 직접 넣어 줌
    Object.defineProperty(e, 'keyCode', { get: () => k.keyCode });
    Object.defineProperty(e, 'which', { get: () => k.keyCode });
    window.dispatchEvent(e);
  },

  init() {
    if (!this.wanted()) return;
    document.body.classList.add('touch');
    const pad = document.createElement('div');
    pad.id = 'touchpad';
    pad.innerHTML = `
      <div class="tp-dpad"><span class="tp-arrow u">▲</span><span class="tp-arrow d">▼</span><span class="tp-arrow l">◀</span><span class="tp-arrow r">▶</span></div>
      <div class="tp-btns">
        <button class="tp-b tp-dash" data-k="dash">달리기</button>
        <button class="tp-b tp-cancel" data-k="cancel">취소<small>메뉴</small></button>
        <button class="tp-b tp-ok" data-k="ok">확인</button>
      </div>`;
    document.body.appendChild(pad);
    this.dpad(pad.querySelector('.tp-dpad'));
    pad.querySelectorAll('.tp-b').forEach(b => this.button(b));
    // 화면을 돌리면 게임 크기를 다시 맞춤
    const refit = () => setTimeout(() => { if (window.game && game.scale) game.scale.refresh(); }, 250);
    window.addEventListener('resize', refit);
    window.addEventListener('orientationchange', refit);
    // 길게 누를 때 뜨는 메뉴·확대 막기
    pad.addEventListener('contextmenu', e => e.preventDefault());
  },

  // 방향 패드: 누른 채로 손가락을 미끄러뜨리면 방향이 바뀜. 누르고 있으면 메뉴 커서가 반복해서 움직임
  dpad(el) {
    let dir = null, id = null, timer = null;
    const set = d => {
      if (d === dir) return;
      clearTimeout(timer);
      if (dir) this.send('keyup', dir);
      dir = d;
      el.dataset.dir = d || '';
      if (!d) return;
      this.send('keydown', d);
      const rep = () => { if (dir === d) { this.send('keydown', d, true); timer = setTimeout(rep, 110); } };
      timer = setTimeout(rep, 380);
    };
    const pick = e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(x, y) < r.width * 0.12) return dir;   // 가운데는 방향 그대로
      return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down');
    };
    el.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; el.setPointerCapture(id); set(pick(e)); });
    el.addEventListener('pointermove', e => { if (e.pointerId === id) set(pick(e)); });
    const end = e => { if (e.pointerId !== id) return; id = null; set(null); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  },

  button(b) {
    const name = b.dataset.k;
    if (name === 'dash') {
      // 달리기는 한 번 누르면 켜지고 다시 누르면 꺼짐
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        const on = !b.classList.contains('on');
        b.classList.toggle('on', on);
        this.send(on ? 'keydown' : 'keyup', 'dash');
      });
      return;
    }
    let id = null;
    b.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; b.classList.add('down'); this.send('keydown', name); });
    const end = e => { if (e.pointerId !== id) return; id = null; b.classList.remove('down'); this.send('keyup', name); };
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
    b.addEventListener('pointerleave', end);
  },
};
