// 튜토리얼 안내창: 화면 아래 반투명 창. 확인 키로 닫음.
// 같은 안내는 한 번만 — id 를 주면 플래그 "튜토_<id>" 로 기억한다 (data/flags.js)
const Tutorial = {
  // 핸드폰이면 키 이름을 화면 버튼 이름으로 (data/config.js 의 touchWords)
  touchWords(s) {
    if (!TouchPad.on) return s;
    for (const [k, v] of Object.entries(DATA.config.touchWords || {})) s = s.split(k).join(v);
    return s;
  },
  seen(id) { return !!(id && Flags.get('튜토_' + id)); },
  async show(lines, id) {
    if (this.seen(id)) return;
    if (id) Flags.set('튜토_' + id, true);
    for (const l of [].concat(lines)) await UI.tutorial(this.touchWords(Script.fill(l)));
  },
};
