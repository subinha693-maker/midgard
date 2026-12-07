/* ─────────────────────────────────────────
   고를 수 있는 OC 4명 (= 난이도). 수치는 전부 임시.
   · growth : [Lv1 값, Lv50 값, 곡선]  곡선 1 = 직선, 1보다 크면 후반에 많이 오름
   · learn  : [레벨, 스킬ID]  — 그 레벨이 되면 자동으로 익힘 (data/skills.js)
   · growth 사이 레벨의 값 = Lv1 값 + (Lv50 값 - Lv1 값) × t^곡선   (t = (레벨-1)/49)
     디버그 메뉴(F9) "성장 곡선 보기"에서 레벨별 수치를 바로 확인할 수 있음
   · startLevel : 시작 레벨. learn 중 이 레벨 이하의 스킬은 처음부터 익힌 상태
   · technique / techLine : OC 선택 화면에 나오는 술식 이름과 한 줄 설명
   · kanyaLine : OC 선택 화면에서 이 배역을 가리킬 때 칸야가 하는 말 (임시 대사)
   · id : 변수 '선택OC' 에 들어가는 번호 → 대사에서 if: "선택OC == 2" 처럼 씀
   · clearFlag : 클리어 횟수를 세는 영구 변수 이름 (data/flags.js)
   ───────────────────────────────────────── */
DATA.oc = {
  satsuki: {
    id: 1, name: "카게 사츠키", sprite: "satsuki",
    gender: "여", age: 17, affiliation: "도쿄 고전 1학년",
    grade: "3급", difficulty: "어려움", weaponType: "카타나", role: "암살형 딜러",
    technique: "은기척골", techLine: "기척을 지워 숨었다가, 다음 일격을 반드시 급소에 꽂는다.",
    kanyaLine: "이 아이는 무대 뒤에서 일하는 배역이야. 관객이 눈치챘을 땐 이미 끝나 있지.",
    startLevel: 1, clearFlag: "클리어_사츠키",
    desc: "체술·속도·운이 높고 체력과 주력 방어가 낮다.\n은신에서 치명타로 끝내는 암살자.",
    growth: {
      hp: [260, 3600, 1.1], mp: [40, 520, 1.0], atk: [26, 400, 1.0], mat: [10, 150, 1.0],
      def: [11, 190, 1.0],  mdf: [8, 130, 1.0], spd: [32, 320, 0.9], luk: [26, 280, 1.0],
    },
    learn: [ [1, "attack"], [1, "ingi_hide"], [5, "batto"], [10, "anatomy_strike"],
             [12, "kokusen"], [20, "masterpiece"], [40, "domain_muon"] ],
    passives: ["aesthetic"],
    startEquip: { weapon: "katana_basic", armor: "uniform_tokyo", accessory: null },
  },

  yoru: {
    id: 2, name: "시라이 요루", sprite: "yoru",
    gender: "남", age: 17, affiliation: "시라이 가문 (고전 위탁)",
    grade: "준1급", difficulty: "보통", weaponType: "검", role: "속도형",
    technique: "시생연련", techLine: "시간을 비틀어 남보다 먼저, 여러 번 움직인다. 대가는 뇌가 치른다.",
    kanyaLine: "시간을 조금씩 훔치는 아이. 너무 많이 훔치면… 머리가 아프대. 후후.",
    startLevel: 10, clearFlag: "클리어_요루",
    desc: "시간을 비트는 술식 '시생연련'.\n여러 번 행동하지만 뇌 부담이 쌓인다.",
    growth: {
      hp: [300, 3900, 1.0], mp: [50, 600, 1.0], atk: [24, 360, 1.0], mat: [16, 220, 1.0],
      def: [14, 210, 1.0],  mdf: [12, 180, 1.0], spd: [36, 360, 0.9], luk: [16, 200, 1.0],
    },
    learn: [ [1, "attack"], [1, "time_sense"], [5, "accel"], [10, "result_first"],
             [12, "kokusen"], [25, "space_cut"], [40, "domain_shiku"] ],
    passives: [],
    startEquip: { weapon: "sword_shirai", armor: "uniform_tokyo", accessory: null },
  },

  saki: {
    id: 3, name: "니시우에 사키", sprite: "saki",
    gender: "여", age: 25, affiliation: "프리랜서 주술사",
    grade: "1급", difficulty: "쉬움", weaponType: "우산 주구", role: "광역 술사",
    technique: "천심우", techLine: "비·안개·번개·태풍. 하늘의 날씨를 불러 전장을 덮는다.",
    kanyaLine: "어른 배역이네. 우산 하나로 하늘을 바꾸는 사람. 제일 편하게 볼 수 있을 거야.",
    startLevel: 15, clearFlag: "클리어_사키",
    desc: "날씨를 부르는 술식 '천심우'.\n주력이 많고 광역 공격이 강하지만 몸은 약하다.",
    growth: {
      hp: [280, 3500, 1.0], mp: [80, 900, 1.0], atk: [12, 180, 1.0], mat: [30, 420, 1.0],
      def: [10, 170, 1.0],  mdf: [20, 260, 1.0], spd: [20, 240, 1.0], luk: [18, 220, 1.0],
    },
    learn: [ [1, "attack"], [1, "rain"], [3, "fog"], [8, "lightning"],
             [12, "kokusen"], [18, "flood"], [25, "typhoon"] ],
    passives: [],
    startEquip: { weapon: "umbrella_tool", armor: "coat_free", accessory: null },
  },

  hiro: {
    id: 4, name: "나카무라 히로", sprite: "hiro",
    gender: "남", age: 19, affiliation: "멸문한 나카무라 가문",
    grade: "2급", difficulty: "보통", weaponType: "검", role: "생존형 탱커",
    technique: "반환원", techLine: "방금 전의 자신으로 되감아, 받은 상처를 없던 일로 만든다.",
    kanyaLine: "쓰러지지 않는 배역. 몇 번이고 되감기는 사람… 나랑 조금 닮았나?",
    startLevel: 6, clearFlag: "클리어_히로",
    desc: "자신의 상태를 되감는 술식 '반환원'.\n쉽게 쓰러지지 않는 방패.",
    growth: {
      hp: [420, 5200, 1.0], mp: [36, 420, 1.0], atk: [20, 300, 1.0], mat: [8, 120, 1.0],
      def: [22, 330, 1.0],  mdf: [16, 240, 1.0], spd: [18, 220, 1.0], luk: [14, 180, 1.0],
    },
    learn: [ [1, "attack"], [1, "rewind_guard"], [5, "taunt"], [10, "retrace"],
             [12, "kokusen"], [20, "counter_rewind"] ],
    passives: ["auto_rewind"],
    startEquip: { weapon: "sword_old", armor: "uniform_tokyo", accessory: null },
  },
};
