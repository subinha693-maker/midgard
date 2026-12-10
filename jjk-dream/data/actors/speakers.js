/* ─────────────────────────────────────────
   대화창에 나오는 이름 → 초상화 연결
   · portrait : assets/faces/<이름>.png 파일 이름 (없으면 null)
                초상화가 없으면 sprite 의 걷기 도트를 크게 키워 자리를 채움
   · 대사 한 줄에서 { say: "고죠", portrait: "gojo_smile", text: "…" } 처럼
     그 줄만 다른 초상화로 바꿀 수도 있음
   · 대사에서 say: "주인공" 이라고 쓰면 지금 고른 OC 이름과 도트가 나옴
   · 여기 없는 이름도 쓸 수 있음 (초상화 칸만 비어 있음)
   ───────────────────────────────────────── */
DATA.speakers = {
  // 꿈의 주인 / 꿈꾸는 사람
  "칸야":     { portrait: "kanya",     sprite: "kanya" },
  "???":      { portrait: "kanya",     sprite: "kanya" },   // 이름이 밝혀지기 전의 칸야
  "메구미":   { portrait: "megumi",    sprite: "megumi" },
  "후시구로": { portrait: "megumi",    sprite: "megumi" },

  // 도쿄 고전
  "이타도리": { portrait: "itadori",   sprite: "itadori" },
  "쿠기사키": { portrait: "kugisaki",  sprite: "kugisaki" },
  "노바라":   { portrait: "kugisaki",  sprite: "kugisaki" },
  "고죠":     { portrait: "gojo",      sprite: "gojo" },
  "마키":     { portrait: "maki",      sprite: "maki" },
  "이누마키": { portrait: "inumaki",   sprite: null },
  "판다":     { portrait: "panda",     sprite: null },
  "옷코츠":   { portrait: "yuta",      sprite: null },
  "나나미":   { portrait: "nanami",    sprite: "nanami" },
  "이지치":   { portrait: null,        sprite: "ijichi" },
  "이에이리": { portrait: null,        sprite: "shoko" },

  // 교토 고전
  "토도":     { portrait: "todo",      sprite: "todo" },
  "마이":     { portrait: "mai",       sprite: null },
  "미와":     { portrait: "miwa",      sprite: null },
  "니시미야": { portrait: "nishimiya", sprite: null },
  "카모":     { portrait: "kamo",      sprite: null },
  "가쿠간지": { portrait: null,        sprite: "gakuganji" },

  // 저주
  "스쿠나":   { portrait: "sukuna",    sprite: "sukuna" },
  "게토":     { portrait: "geto",      sprite: null },
  "마히토":   { portrait: "mahito",    sprite: "mahito" },
  "조고":     { portrait: "jogo",      sprite: null },
  "하나미":   { portrait: "hanami",    sprite: null },

  // OC (초상화가 생기면 portrait 에 파일 이름)
  "카게 사츠키":   { portrait: null, sprite: "satsuki" },
  "시라이 요루":   { portrait: null, sprite: "yoru" },
  "니시우에 사키": { portrait: null, sprite: "saki" },
  "나카무라 히로": { portrait: null, sprite: "hiro" },

  // 4장 (진 루트)
  "동기 메구미":   { portrait: "megumi", sprite: "megumi" },   // 칸야가 변장한 '창가의 메구미'
  "츠미키":        { portrait: null, sprite: "tsumiki" },
  "사츠키":        { portrait: null, sprite: "satsuki" },
  "요루":          { portrait: null, sprite: "yoru" },
  "사키":          { portrait: null, sprite: "saki" },
  "히로":          { portrait: null, sprite: "hiro" },
  "내면 주령":     { portrait: null, sprite: "megumi_shadow" },
  "카게 가문의 그림자": { portrait: null, sprite: "kage_shadow" },
  "그림자 주령":   { portrait: null, sprite: null },
  "？？？":        { portrait: null, sprite: null },   // 전각 물음표: 칸야가 아닌 '모르는 목소리' (문 밖·흰빛 너머)
};
