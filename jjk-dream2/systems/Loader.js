// 데이터 파일(data/*.js)을 순서대로 불러오고, 문법 오류를 화면에 알려 준다.
// file:// 로 열어도 되도록 fetch 대신 <script> 태그를 붙인다.
window.DATA = window.DATA || {};
DATA.script = DATA.script || {};
DATA.maps = DATA.maps || {};

const Loader = {
  errors: [],

  loadData(files) {
    let done = 0;
    const bar = document.querySelector('#boot .bar i');
    return Promise.all(files.map(src => new Promise(resolve => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;   // 한꺼번에 받고, 실행은 목록 순서대로
      const fin = () => { done++; if (bar) bar.style.width = Math.round(done / files.length * 100) + '%'; resolve(); };
      s.onload = fin;
      s.onerror = () => { Loader.report(`<b>${src}</b> 파일을 찾을 수 없습니다. data/manifest.js 의 이름을 확인하세요.`); fin(); };
      document.head.appendChild(s);
    })));
  },

  bootDone() { const b = document.getElementById('boot'); if (b) b.remove(); },

  report(html) {
    this.errors.push(html);
    const box = document.getElementById('errors');
    if (!box) return;
    box.style.display = 'block';
    box.innerHTML = '<button onclick="this.parentNode.style.display=\'none\'">닫기</button>'
      + '<b>오류가 있습니다</b> (고친 뒤 F5)\n' + this.errors.join('\n');
  },

  // 게임 중 경고 (콘솔 + 디버그일 때 화면 알림)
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
window.addEventListener('unhandledrejection', e => {
  const r = e.reason || {};
  Loader.report(`<b>실행 오류</b> ${r.message || r}\n${(r.stack || '').split('\n').slice(1, 3).join('\n')}`);
});
