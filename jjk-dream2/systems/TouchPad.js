// 핸드폰·태블릿용 화면 버튼.
//  조이스틱(이동) / 확인 / 취소·메뉴 / 은신(눌러서 켜고 끔) / 체술(Z) / 유암귀(X) / DBG(F9, 디버그일 때만)
//  손가락 입력을 키보드 입력으로 바꿔 넘긴다 (systems/Input.js 가 받음).
//  키보드가 있는 컴퓨터에서는 나오지 않음. 주소 끝에 #touch 를 붙이면 컴퓨터에서도 보임.
//  게임 화면을 손가락으로 누르면 대사 넘김·메뉴 고르기도 됨 (UIScene 이 처리)
const TouchPad = {
  on: false,
  KEYS: {
    up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight',
    ok: 'Enter', cancel: 'Escape', sneak: 'ShiftLeft', takedown: 'KeyZ', yuanki: 'KeyX', debug: 'F9',
  },

  wanted() {
    if (location.hash === '#touch') return true;
    return ('ontouchstart' in window) || navigator.maxTouchPoints > 0 ||
           (window.matchMedia && matchMedia('(pointer: coarse)').matches);
  },

  send(type, name, repeat = false) {
    window.dispatchEvent(new KeyboardEvent(type, { code: this.KEYS[name], key: this.KEYS[name], repeat, bubbles: true, cancelable: true }));
  },

  init() {
    if (!this.wanted()) return;
    this.on = true;
    document.body.classList.add('touch');
    const pad = document.createElement('div');
    pad.id = 'touchpad';
    pad.innerHTML = `
      <div class="tp-dpad"><span class="tp-arrow u"></span><span class="tp-arrow d"></span><span class="tp-arrow l"></span><span class="tp-arrow r"></span><div class="tp-knob"></div></div>
      <div class="tp-btns">
        <button class="tp-b tp-yuan off" data-k="yuanki">유암귀<small>X</small></button>
        <button class="tp-b tp-take off" data-k="takedown">체술<small>Z</small></button>
        <button class="tp-b tp-sneak" data-k="sneak">은신<small>살금</small></button>
        <button class="tp-b tp-cancel" data-k="cancel">취소<small>메뉴</small></button>
        <button class="tp-b tp-ok" data-k="ok">확인</button>
      </div>
      <button class="tp-b tp-dbg" data-k="debug" style="display:none">DBG</button>`;
    document.body.appendChild(pad);
    this.el = pad;
    this.dpad(pad.querySelector('.tp-dpad'));
    pad.querySelectorAll('.tp-b').forEach(b => this.button(b));
    const refit = () => setTimeout(() => { if (window.game && game.scale) game.scale.refresh(); FX.fit(); }, 250);
    window.addEventListener('resize', refit);
    window.addEventListener('orientationchange', refit);
    pad.addEventListener('contextmenu', e => e.preventDefault());
  },

  // 디버그 버튼은 config.debug 일 때만
  showDebug(on) { if (this.el) this.el.querySelector('.tp-dbg').style.display = on ? '' : 'none'; },

  // 지금 쓸 수 있는 버튼에 불 켜기 (StageScene 이 매 프레임 부름)
  //  take: 체술 가능 / yuan: 'lit' 지금 쓸 수 있음, 'ready' 준비됨, 'cool' 쿨타임 / sneak: 켜져 있나
  hint(h) {
    if (!this.el) return;
    const key = JSON.stringify(h);
    if (key === this.lastHint) return;
    this.lastHint = key;
    const t = this.el.querySelector('.tp-take'), y = this.el.querySelector('.tp-yuan');
    t.classList.toggle('lit', !!h.take); t.classList.toggle('off', !h.take && !h.field);
    y.classList.toggle('lit', h.yuan === 'lit'); y.classList.toggle('off', h.yuan === 'cool' || !h.field);
    y.querySelector('small').textContent = h.yuan === 'cool' ? (h.yuanText || '') : 'X';
  },
  // 은신 버튼을 끔 (스테이지를 나갈 때)
  releaseSneak() {
    if (!this.el) return;
    const b = this.el.querySelector('.tp-sneak');
    if (b.classList.contains('on')) { b.classList.remove('on'); this.send('keyup', 'sneak'); }
  },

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
    if (name === 'sneak') {
      // 은신은 한 번 누르면 켜지고 다시 누르면 꺼짐 (계속 누르고 있기 어려워서)
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        const on = !b.classList.contains('on');
        b.classList.toggle('on', on);
        this.send(on ? 'keydown' : 'keyup', 'sneak');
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
