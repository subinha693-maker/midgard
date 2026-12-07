// 핸드폰·태블릿용 화면 버튼 (조이스틱 + 확인 / 취소 / 달리기)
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
      <div class="tp-dpad"><span class="tp-arrow u"></span><span class="tp-arrow d"></span><span class="tp-arrow l"></span><span class="tp-arrow r"></span><div class="tp-knob"></div></div>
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

  // 조이스틱: 손잡이를 끌면 그쪽으로 걷는다 (게임은 상하좌우 4방향이라 더 많이 기운 쪽으로).
  // 끌고 있으면 메뉴 커서도 반복해서 움직임. 손을 떼면 손잡이가 가운데로 돌아옴
  dpad(el) {
    const knob = el.querySelector('.tp-knob');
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
    const drag = e => {
      const r = el.getBoundingClientRect();
      let x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      const max = r.width * 0.28, len = Math.hypot(x, y);
      if (len > max) { x *= max / len; y *= max / len; }
      knob.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
      // 조금만 기울이면(데드존) 멈춤, 방향이 바뀔 때는 살짝 여유를 둬서 떨리지 않게
      if (len < r.width * 0.14) return set(null);
      const ax = Math.abs(x), ay = Math.abs(y);
      const keepH = dir === 'left' || dir === 'right', keepV = dir === 'up' || dir === 'down';
      const horiz = keepH ? ax * 1.25 >= ay : keepV ? ax > ay * 1.25 : ax > ay;
      set(horiz ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down'));
    };
    el.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; el.setPointerCapture(id); el.classList.add('held'); drag(e); });
    el.addEventListener('pointermove', e => { if (e.pointerId === id) drag(e); });
    const end = e => {
      if (e.pointerId !== id) return;
      id = null; el.classList.remove('held');
      knob.style.transform = 'translate(-50%, -50%)';
      set(null);
    };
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
