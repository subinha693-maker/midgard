/* ─────────────────────────────────────────
   캐릭터 걷기 도트 연결표 (임시 그림)
   · 그림 파일: assets/characters/<파일>.png
     쯔꾸르 VX/MZ 1인 형식: 가로 3칸(걷기) × 세로 4줄(아래·왼·오른·위), 한 칸 32×32
     (화면에서는 48px 타일 높이에 맞게 키워서 그림)
   · frame : 한 칸 크기(px). 생략하면 32. 48짜리 도트는 frame: 48
   · rows  : [아래, 왼쪽, 오른쪽, 위] 를 시트의 몇 번째 줄(0부터)로 쓸지. 생략하면 [0,1,2,3]
   · index : 8명이 든 쯔꾸르 시트(가로 4 × 세로 2)에서 몇 번째 캐릭터인지 (왼쪽 위 0 ~ 오른쪽 아래 7)
             생략하면 파일 전체가 1명
   · 다른 그림으로 바꾸려면 file 값만 고치고 F5
   · note 는 메모일 뿐 게임에 쓰이지 않음
   ───────────────────────────────────────── */
DATA.sprites = {
  // ── 고를 수 있는 OC (배역) ──
  satsuki:   { file: "satsuki",   note: "금발 + 붉은 고양이 귀 후드 (사용자 지정)" },
  yoru:      { file: "yoru",      note: "푸른 머리 + 목도리 검사. 속도형" },
  saki:      { file: "saki",      note: "푸른 긴 머리 + 망토, 성인 느낌. 비·날씨" },
  hiro:      { file: "hiro",      note: "갈색 뻗친 머리 + 털 깃. 거친 생존형" },

  // ── OC를 고르기 전 주인공: 얼굴 없는 검은 실루엣 (from 의 도트를 까맣게 칠해 만듦) ──
  silhouette: { from: "kugisaki", color: "#07060c", note: "인트로에서 모습을 고르기 전" },
  // 4장
  megumi_shadow: { from: "megumi", color: "#0c0a16", note: "그림자로 된 메구미 (빈 배역·내면 주령)" },
  // 4장 입장 연출: OC 선택 화면에서 초상화가 꺼진 뒤 남는 그림자 (이름 = OC그림 + "_shadow")
  satsuki_shadow: { from: "satsuki", color: "#2a2140" },
  yoru_shadow:    { from: "yoru",    color: "#2a2140" },
  saki_shadow:    { from: "saki",    color: "#2a2140" },
  hiro_shadow:    { from: "hiro",    color: "#2a2140" },
  kage_shadow:   { from: "satsuki", color: "#14101c", note: "카게 가문의 그림자 (임시: 사츠키 실루엣)" },
  tsumiki:       { file: "shoko", note: "츠미키 (임시: 쇼코 그림). 츠미키 도트를 assets/characters/tsumiki.png 로 넣고 file: \"tsumiki\" 로 바꾸기" },

  // ── 꿈의 주인 / 꿈꾸는 사람 ──
  kanya:     { file: "kanya",     note: "보라 긴 머리 + 붉은 머리띠, 걷기 모션 포함 (사용자 지정)" },
  megumi:    { file: "megumi",    frame: 48, note: "검은 뻗친 머리 + 검은 옷 (사용자 지정, 48px 도트)" },

  // ── 원작 캐릭터 ──
  itadori:   { file: "itadori",   note: "붉은 뻗친 머리" },
  kugisaki:  { file: "kugisaki",  note: "주황 머리" },
  gojo:      { file: "gojo",      note: "은백 뻗친 머리 + 남색 옷 (안대 없음)" },
  nanami:    { file: "nanami",    note: "금발, 차분히 감은 눈" },
  ijichi:    { file: "ijichi",    note: "안경 + 검은 정장" },
  todo:      { file: "todo",      note: "근육질 + 머리띠" },
  gakuganji: { file: "gakuganji", note: "대머리 + 수염 노인" },
  shoko:     { file: "shoko",     note: "갈색 긴 머리 (가운 대신 초록 옷)" },
  mahito:    { file: "mahito",    note: "회청색 긴 머리 (꿰맨 자국 없음)" },
  maki:      { file: "maki",      note: "청록 긴 머리 (안경 없음)" },
  sukuna:    { file: "itadori",   note: "이타도리 그림 재사용 → 나중에 문신 색 덧칠" },

  // ── 물건 (문·상자) : 맵 이벤트의 sprite 로 씀 ──
  door_wood:  { file: "obj_doors",  index: 4, note: "나무 문 (닫힘)" },
  door_stone: { file: "obj_doors",  index: 6, note: "돌문 (닫힘)" },
  chest_red:  { file: "obj_chests", index: 0, note: "빨간 보물상자" },
};
