// 데이터 파일(data/*.js)을 순서대로 불러오고, 문법 오류를 화면에 알려 준다.
window.DATA = window.DATA || {};
DATA.script = DATA.script || {};
DATA.maps = DATA.maps || {};

const Loader = {
  errors: [],

  // <script> 태그를 하나씩 붙여 불러온다 (file:// 로 열어도 동작)
  // 한꺼번에 내려받되(async = false) 실행은 목록 순서대로. 핸드폰에서 하나씩 받으면 오래 걸려서
  loadData(files) {
    let done = 0;
    const bar = document.querySelector('#boot .bar i');
    return Promise.all(files.map(src => new Promise(resolve => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      const fin = () => { done++; if (bar) bar.style.width = Math.round(done / files.length * 100) + '%'; resolve(); };
      s.onload = fin;
      s.onerror = () => { Loader.report(`<b>${src}</b> 파일을 찾을 수 없습니다. data/manifest.js 의 이름을 확인하세요.`); fin(); };
      document.head.appendChild(s);
    })));
  },

  // 맵의 copyOf: "다른 맵ID" — 바닥·벽·소품을 그 맵에서 그대로 빌려 온다 (4장의 밝은 고전·그림자 시부야)
  //  빌려 오는 것: tileset ground props legend space start name (자기 맵에 적은 것이 우선)
  resolveMaps() {
    const keys = ['tileset', 'ground', 'props', 'legend', 'space', 'start', 'name'];
    for (const [id, m] of Object.entries(DATA.maps)) {
      let b = m.copyOf, n = 0;
      while (b && n++ < 5) {
        const src = DATA.maps[b];
        if (!src) { this.report(`맵 <b>${id}</b> 의 copyOf "${b}" 가 없습니다.`); break; }
        for (const k of keys) if (m[k] === undefined && src[k] !== undefined) m[k] = src[k];
        b = src.copyOf;
      }
    }
  },

  // 그림을 불러오기 시작하면 HTML 로딩 글자는 치움
  bootDone() { const b = document.getElementById('boot'); if (b) b.remove(); },

  report(html) {
    this.errors.push(html);
    const box = document.getElementById('errors');
    if (!box) return;
    box.style.display = 'block';
    box.innerHTML = '<button onclick="this.parentNode.style.display=\'none\'">닫기</button>'
      + '<b>오류가 있습니다</b> (고친 뒤 F5)\n' + this.errors.join('\n');
  },

  // 게임 중 경고 (콘솔 + 디버그일 때 화면 토스트)
  warn(msg) {
    console.warn('[경고]', msg);
    if (window.UI && UI.ready && DATA.config && DATA.config.debug) UI.toast('⚠ ' + msg, 4000);
  },
};

// 데이터 파일 문법 오류 (쉼표 빠짐 등) → 파일 이름과 줄 번호를 보여 줌
window.addEventListener('error', e => {
  const file = (e.filename || '').split('/').slice(-3).join('/');
  let hint = '';
  if (/Unexpected token|Unexpected identifier|missing|Unexpected string|Invalid or unexpected/.test(e.message)) {
    hint = ' — 바로 위나 그 줄에 쉼표(,) · 따옴표(") · 괄호가 빠졌는지 확인하세요.';
  }
  Loader.report(`<b>${file || '(알 수 없음)'}</b> ${e.lineno || '?'}번째 줄: ${e.message}${hint}`);
});
