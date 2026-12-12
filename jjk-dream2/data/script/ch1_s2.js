// 임시 초안입니다. 마음대로 고치세요.
// 1장 「잠든 사람들」 스테이지 2 · 잠든 병동 — 대본 2-0 ~ 2-7
// 한 줄 = 한 동작. 쓸 수 있는 동작은 docs/script_guide.md
// 맵: stage2_hospital_1f(1층·주차장) stage2_stairs(비상계단) stage2_hospital_5f(5층) stage2_store(2-7 편의점 앞)
// 인물 id: reke / 1층 guardA guardB(교대 전) guardC guardD(교대 후) / 5층 w1~w5 w512(몽유 환자) nm512(512호 주령)
//          nurse(간호사) nm1~nm6(악몽 주령) g5a g5b(올라온 경비원) maiko(507호) / 편의점 ijichi

// ───────────── 2-0. 새벽 두 시 (오프닝) ─────────────
DATA.script.ch1_s2_opening = [
  { hud: false },
  { fade: 'out', time: 1 },
  { snow: 0 },
  { cam: [16, 9], time: 0 },
  { wait: 20 },
  { fade: 'in', time: 60 },
  { text: '도립 병원 뒤편 직원 주차장. 새벽 1시 50분. 눈이 그쳤다. 바닥에 얼어붙은 눈.' },
  { text: '병원 건물은 거의 모든 창이 꺼져 있다. 5층 한 줄만, 희미한 초록 비상등이 켜져 있다.' },
  { cam: 'reke', time: 60 },
  { text: '레케가 자전거 보관대 그림자 속에 서 있다. 손에는 아무것도 없다. 평면도는 머릿속에 있다.' },
  { sfx: 'tap', wait: 20 },
  { text: '휴대폰 진동. 이지치의 문자.' },
  { phone: ['이지치: 2시 정각 1층 경비 교대입니다. 교대 때 3분 정도 정문 쪽에 둘 다 모입니다. 수면 환자는 5층 서쪽 병동, 첫 번째 환자는 507호입니다.'] },
  { phone: ['이지치: 그리고 혹시 몰라서 말씀드리면, 병원 분들은 전부 일반인입니다. 부디'] },
  { text: '문자가 거기서 끝난다. 잠시 뒤 한 통 더.' },
  { sfx: 'tap', wait: 20 },
  { phone: ['이지치: 부디 살살 부탁드립니다.'] },
  { text: '레케가 휴대폰을 넣는다.' },
  { hud: { name: 'STAGE 2 — 잠든 병동', goal: '507호 조사 → 탈출', cond: '일반인을 해치지 말 것' } },
  { wait: 50 },
  { tutorial: [
    '이번 스테이지에는 처단할 표적이 없습니다. 들키지 않고 목표를 이루세요.',
    '일반인에게는 유암귀를 쓸 수 없습니다. 꼭 필요하면 체술로 기절시키되, 쓰러진 사람을 들키면 경보가 울립니다.',
  ], id: 'civilian' },
  { checkpoint: 'start' },
];

// ───────────── 2-1. 1층 · 교대 시간 ─────────────
// 창문 (밖에서 조사)
DATA.script.ch1_s2_window_in = [
  { text: '1층 직원 출입구. 카드키 문 옆 창문이 한 뼘 열려 있다.' },
  { fade: 'out', time: 18 },
  { warp: 'reke', to: [28, 13], dir: 'up' },
  { cam: 'reke' },
  { fade: 'in', time: 18 },
  { text: '1층 복도. 형광등 절반이 꺼져 있다. 대기실 의자, 꺼진 자판기, 접수대.' },
  { text: '경비원 둘이 손전등을 들고 순찰한다. 손전등 불빛이 곧 시야(부채꼴)다.' },
  { checkpoint: 'f1_inside', label: '1층 창문 안쪽' },
];
DATA.script.ch1_s2_window_look = [
  { text: '들어온 창문. 주차장의 찬 공기가 한 뼘 틈으로 들어온다.' },
];

// 대기실에 들어서면 (경비원 둘이 마주쳐 대화)
DATA.script.ch1_s2_lobby_talk = [
  { cam: [8, 8], time: 50 },
  { say: '경비원A', text: '또 5층이야? 오늘 몇 번째야.' },
  { say: '경비원B', text: '세 번. 간호사가 또 무섭다고 불렀어. 복도에 누가 서 있다고.' },
  { say: '경비원A', text: '서 있긴 누가 서 있어. 다 자는 환자들인데.' },
  { say: '경비원B', text: '그러니까 무서운 거지. 자는 사람이 서 있으니까.' },
  { say: '경비원A', text: '…그만해라. 원장님이 괜히 경비 두 배로 늘린 줄 알아? 기자들 때문이야. 기자.' },
  { say: '경비원B', text: '기자는 무슨. 가족들이 자꾸 이상한 소리 하잖아. 밤에 병실에 빨간 옷 입은 여자가 있었다고.' },
  { say: '경비원A', text: '그래서 우리가 있는 거고. 빨간 옷 보이면 잡으면 되지.' },
  { text: '둘이 웃는다. 웃음이 금방 끊긴다.' },
  { cam: [2, 11], time: 40 },
  { text: '그때, 대기실 구석 그림자 속. 빨간 후드 끝이 아주 조금 보인다. 경비원들은 보지 못한다.' },
  { cam: 'reke', time: 40 },
];

// 2시 정각 (data/stages.js schedule) — 무전 → 교대 03:00
DATA.script.ch1_s2_shift = [
  { if: '맵:stage2_hospital_1f', then: [
    { sfx: 'radio', wait: 20 },
    { say: '무전', text: '교대 왔습니다. 정문으로.' },
    { say: '경비원A', text: '예, 갑니다.', if: '적:guardA == 0' },
  ] },
  { flag: 's2_교대중' },
  { timer: 'shift', sec: 'shiftChangeSec', label: '교대', script: 'ch1_s2_shift_end' },
  { if: '맵:stage2_hospital_1f', then: [
    { tutorial: '교대 시간 동안은 순찰이 비어 있습니다. 서두르세요.', id: 'shift' },
  ] },
];
// 교대 끝 (타이머)
DATA.script.ch1_s2_shift_end = [
  { flag: { s2_교대중: false, s2_교대끝: true } },
  { if: '맵:stage2_hospital_1f', then: [
    { text: '새 경비원 둘이 순찰을 다시 시작한다.' },
  ] },
];

// 조사: 접수대 위 방문자 명부
DATA.script.ch1_s2_visitors = [
  { text: '접수대 위 방문자 명부.' },
  { text: '오늘 날짜 칸이 비어 있다. 맨 마지막 기록은 사흘 전. 「507호 보호자 — 사쿠라이 하루(10)」' },
  { text: '이름 옆에 아이 글씨로 그린 작은 꽃.' },
  { think: '골목 전단지의 글씨다.' },
  { clue: 's2_visitors' },
];
DATA.script.ch1_s2_visitors_again = [
  { text: '방문자 명부. 「507호 보호자 — 사쿠라이 하루(10)」 옆의 작은 꽃.' },
];

// 조사: 자판기
DATA.script.ch1_s2_vending = [
  { text: '이번엔 불이 켜져 있다. 따뜻한 코코아만 남아 있다.' },
  { wait: 40 },
  { text: '레케가 잠깐 멈춰 선다. 그냥 지나간다.' },
];

// 조사: 정문 유리문
DATA.script.ch1_s2_entrance = [
  { text: '정문 유리문. 잠겨 있다. 밖은 아직 어둡다.' },
];

// 경비원을 체술로 기절시켰을 때 (처음 한 번만 연출)
DATA.script.ch1_s2_guard_ko = [
  { if: '!s2_첫체술', then: [
    { flag: 's2_첫체술' },
    { fade: 'out', time: 14 },
    { hideBody: true },
    { fade: 'in', time: 14 },
    { text: '레케가 쓰러진 경비원을 대기실 소파 뒤 그림자로 끌어다 놓는다.' },
    { text: '레케가 경비원의 모자를 얼굴 위에 덮어 준다. 자는 것처럼.' },
    { tutorial: '기절시킨 사람은 그림자 칸으로 옮겨 두면 다른 적에게 잘 들키지 않습니다. (체술 직후 확인 키를 누르고 있으면 끌어서 옮김)', id: 'drag' },
  ] },
];

// 1층 비상계단 문
DATA.script.ch1_s2_to_stairs = [
  { if: 's2_탈출', then: [{ text: '비상계단 문. 위층의 웃음소리는 이제 들리지 않는다.' }, { end: true }] },
  { fade: 'out', time: 14 },
  { sfx: 'door' },
  { mapGo: 'stage2_stairs', at: [4, 14], dir: 'up' },
  { fade: 'in', time: 14 },
];

// ───────────── 2-2. 비상계단 ─────────────
DATA.script.ch1_s2_stairs = [
  { text: '비상계단. 초록 비상구 표시등. 계단을 오를수록 조금씩 추워진다.' },
  { text: '2층, 3층, 4층. 층마다 문 너머로 평범한 병원 소리가 들린다. 기계음, 누군가의 기침.' },
  { text: '4층과 5층 사이 계단참. 레케의 발이 멈춘다.' },
  { bgm: false },
  { wait: 40 },
  { text: '소리가 없다. 기계음도, 기침도.' },
  { cam: [4, 4], time: 40 },
  { text: '계단 위쪽 벽에 얇은 물자국 같은 것이 번져 있다.' },
  { overlay: 'crayon', area: [1, 3, 8, 3], time: 70 },
  { text: '가까이 보면 물이 아니다. 크레파스로 그린 낙서처럼, 꽃과 해와 웃는 얼굴이 아주 희미하게 떠올랐다 사라진다.' },
  { overlay: false, time: 40 },
  { cam: 'reke', time: 30 },
  { think: '잔예가 아니다.' },
  { think: '…꿈이 새고 있다.' },
  { edgeWave: true },
  { bgm: 'ward' },
];
DATA.script.ch1_s2_stairs_up = [
  { if: 's2_탈출', then: [{ text: '문 너머의 웃음소리는 끊겼다. 다시 열 이유는 없다.' }, { end: true }] },
  { fade: 'out', time: 14 },
  { sfx: 'door' },
  { mapGo: 'stage2_hospital_5f', at: [38, 8], dir: 'left' },
  { fade: 'in', time: 14 },
];
DATA.script.ch1_s2_stairs_down = [
  { fade: 'out', time: 14 },
  { sfx: 'door' },
  { mapGo: 'stage2_hospital_1f', at: [2, 2], dir: 'down' },
  { fade: 'in', time: 14 },
  { if: 's2_탈출 && !s2_1층내려옴', then: [{ call: 'ch1_s2_escape_1f' }] },
];

// ───────────── 2-3. 5층 · 수면 병동 ─────────────
DATA.script.ch1_s2_ward = [
  { cam: [20, 8], time: 60 },
  { text: '5층 서쪽 병동. 복도 전체가 초록 비상등 색이다. 바닥 타일 몇 칸이 가끔 아이 방 카펫 무늬로 바뀌었다 돌아온다.' },
  { cam: [32, 6], time: 40 },
  { text: '복도 끝 간호사 스테이션. 야간 간호사 하나가 책상에 엎드려 졸고 있다.' },
  { cam: [14, 8], time: 60 },
  { text: '그리고 복도에, 사람들이 서 있다.' },
  { text: '환자복을 입은 사람들. 눈을 감은 채 아주 천천히 걷는다. 링거대를 끌고 가는 사람도 있다.' },
  { cam: 'w1', time: 30 },
  { text: '한 사람이 벽에 이마를 대고 서서 중얼거린다.' },
  { say: '몽유 환자', text: '…찾았다… 아니야… 아직이야… 다시 숨어…' },
  { cam: 'w2', time: 30 },
  { text: '다른 사람은 제자리에서 빙글빙글 돈다.' },
  { say: '몽유 환자', text: '술래가… 술래가 오면 안 돼…' },
  { cam: 'reke', time: 50 },
  { text: '레케가 복도 입구 그림자에 멈춘다.' },
  { tutorial: [
    '잠든 채 걸어 다니는 환자들입니다. 눈을 감고 있어 시야가 없는 대신, 소리와 닿는 것에 반응합니다.',
    '환자 주변의 옅은 원은 "듣는 범위"입니다. 그 안에서 그냥 걸으면 환자가 비명을 지릅니다. 은신 걸음으로 지나가세요.',
    '환자와 같은 칸에 닿으면 바로 비명이 나옵니다. 환자는 체술로 기절시킬 수 없습니다.',
  ], id: 'walker' },
  { cam: 'nm3', time: 40 },
  { text: '환자들 사이사이에 악몽 주령이 떠다닌다. 아이가 그린 그림처럼 삐뚤빼뚤한 검은 형체. 손이 너무 길고 웃는 입이 너무 크다.' },
  { text: '악몽 주령에게는 시야가 있다. 대신 환자 곁을 떠나지 않고 맴돈다.' },
  { cam: 'reke', time: 40 },
  { tutorial: '악몽 주령은 유암귀로 처단할 수 있습니다. 단, 쓰고 나면 7분 동안 이 층을 체술 없이 버텨야 합니다.', id: 'nightmare' },
];

// 몽유 환자가 비명 (data/stages.js onScream) — 그 뒤 근처 악몽 주령이 몰려와 전투
DATA.script.ch1_s2_scream = [
  { say: '몽유 환자', text: '찾았다아아아——!!' },
  { text: '복도의 환자들이 일제히 같은 방향으로 고개를 돌린다. 눈은 감은 채.' },
  { if: '맵:stage2_hospital_5f && !s2_간호사_깸 && !s2_경비증원 && !s2_탈출', then: [
    { flag: 's2_간호사_깸' },
    { cam: 'nurse', time: 30 },
    { text: '간호사가 깨어난다.' },
    { cam: 'reke', time: 30 },
  ] },
];

// 몽유 환자에게 체술 키 (환자마다 한 번)
DATA.script.ch1_s2_walker_refuse = [
  { text: '레케의 손이 환자 목덜미 앞에서 멈춘다.' },
  { text: '환자는 울고 있다. 눈을 감은 채로.' },
  { text: '레케가 손을 거둔다.' },
];

// 깨어난 간호사에게 들킴 (nurse 의 onDetect) → 1층 경비원이 올라옴
DATA.script.ch1_s2_nurse_call = [
  { say: '간호사', text: '누, 누구세요?! …경비실, 경비실이죠? 5층에 누가——' },
  { text: '간호사가 내선 전화를 붙든다. 1층 경비원이 올라온다.' },
  { flag: 's2_경비증원' },
  { enemy: 'nurse', state: 'calm' },
  { alarm: false },
];

// 조사: 간호사 스테이션 (졸고 있을 때만)
DATA.script.ch1_s2_nurse_log = [
  { text: '야간 간호 일지. 펼쳐진 쪽에 같은 문장이 여러 줄 적혀 있다.' },
  { text: '「501 — 잠꼬대. "놀이가 아직 안 끝났어"」' },
  { text: '「503 — 잠꼬대. "놀이가 아직 안 끝났어"」' },
  { text: '「507 — 잠꼬대 없음. 계속 웃는 얼굴. 손목의 리본, 보호자 것 아님. 제거 시도 → 다음 날 다시 묶여 있음(?)」' },
  { text: '마지막 줄 옆에 간호사가 볼펜으로 꾹꾹 눌러 쓴 물음표가 세 개.' },
  { clue: 's2_nurse_log' },
];
DATA.script.ch1_s2_nurse_awake = [
  { text: '간호사가 깨어 있다. 지금은 일지에 손을 댈 수 없다.' },
];

// 조사: 복도 창문
DATA.script.ch1_s2_window = [
  { text: '창밖. 눈이 그쳤는데 이 층 창밖에서만 눈이 내린다. 위로.' },
  { snow: 2, reverse: 90 },
  { text: '레케가 창에 손을 댄다. 유리가 차갑지 않다. 미지근하다.' },
  { snow: 0 },
];

// [선택 이벤트 · 숨 막히는 환자] 512호 앞
DATA.script.ch1_s2_512 = [
  { cam: 'w512', time: 40 },
  { text: '악몽 주령 하나가 몽유 환자의 등에 매달려 있다. 긴 손가락이 환자의 목을 감고 있다.' },
  { text: '환자가 숨을 헐떡이며 걷는다. 발걸음이 점점 느려진다.' },
  { say: '몽유 환자', text: '…놀이… 아직… 안 끝났… 어…' },
  { cam: 'reke', time: 40 },
];
// 유암귀로 처단 (nm512 의 onKill)
DATA.script.ch1_s2_512_save = [
  { enemy: 'nm512', state: 'gone' },
  { text: '주령이 흩어진다.' },
  { enemy: 'w512', state: 'down' },
  { pose: 'w512', as: 'kneel' },
  { text: '환자가 숨을 크게 들이쉬고 벽에 기대 주저앉는다. 여전히 깨지 않는다. 하지만 울음은 멎는다.' },
  { flag: 's2_512_구조' },
  { bgm: 'ward' },
];
// 그냥 지나치면 (512호를 지나 서쪽으로)
DATA.script.ch1_s2_512_pass = [
  { face: 'reke', dir: 'right' },
  { wait: 30 },
  { text: '레케가 한 번 뒤돌아본다. 그리고 간다.' },
  { face: 'reke', dir: 'left' },
  { flag: 's2_512_지나침' },
];

// ───────────── 2-4. 507호 ─────────────
DATA.script.ch1_s2_507 = [
  { text: '507호 문 앞. 문틈으로 빛이 새어 나온다. 비상등 초록이 아니라, 따뜻한 주황빛.' },
  { text: '레케가 문을 민다.' },
  { sfx: 'door' },
  { move: 'reke', to: [11, 12], speed: 2 },
  { face: 'reke', dir: 'right' },
  { cam: [12, 12], time: 40 },
  { text: '1인실. 침대 하나. 창가에 아이가 접은 종이학 몇 개.' },
  { text: '침대에 30대 여자가 누워 있다. 사쿠라이 마이코. 골목 전단지의 "엄마".' },
  { text: '다른 환자들과 달리 울지 않는다. 땀도 흘리지 않는다. 입가에 옅은 웃음이 걸려 있다.' },
  { text: '골목 전단지에는 "엄마가 자면서 울어요"라고 적혀 있었다. 지금은 웃고 있다.' },
  { text: '그게 더 이상하다.' },
  { text: '침대 옆 탁자에 크레파스 그림 한 장. 엄마와 아이가 손을 잡고 있다. 그림 아래 「엄마 빨리 일어나」.' },
  { text: '레케가 그림을 잠깐 본다.' },
  { text: '이불 밖으로 나온 마이코의 왼쪽 손목.' },
  { text: '빨간 리본이 묶여 있다. 벨벳처럼 윤이 나는, 너무 고운 리본. 병원 물건이 아니다.' },
  { text: '리본 끝이 바람도 없는데 아주 조금 흔들린다.' },
  { cam: 'reke', time: 30 },
];
DATA.script.ch1_s2_drawing = [
  { text: '크레파스 그림. 엄마와 아이가 손을 잡고 있다. 그림 아래 「엄마 빨리 일어나」.' },
];

// ───────────── 2-5. 겹쳐진 꿈 (리본 조사) ─────────────
// 연출이 긴 구간: 대사가 도는 동안 유암귀 시계는 멈춰 있음
DATA.script.ch1_s2_dream = [
  { text: '레케가 리본을 내려다본다. 오래.' },
  { text: '장갑 낀 손이 리본 쪽으로 천천히 뻗는다.' },
  { text: '레케의 손끝이 리본에 닿는다.' },
  { bgm: false },
  { sfx: 'orgel_full' },
  { text: '오르골 한 소절. 타이틀에서 들리던 그 곡이다. 이번엔 끊기지 않는다.' },
  { cam: [11, 10], time: 30 },
  { text: '병실 벽지가 안쪽에서부터 젖은 종이처럼 번진다.' },
  { overlay: 'carousel', area: [6, 6, 11, 6], time: 90 },
  { text: '번진 자리에 다른 풍경이 비친다. 밤의 놀이공원. 멈춰 선 회전목마. 색색의 전구가 하나씩 켜진다.' },
  { text: '침대 머리맡 벽 너머로, 마이코가 서 있다. 꿈속의 마이코. 맨발로 회전목마 앞에 서서 누군가의 손을 잡고 웃고 있다.' },
  { text: '그 손의 주인은 보이지 않는다. 화면 가장자리에 걸친, 붉은 드레스 자락과 레이스 소매만.' },
  { shake: 2, time: 12 },
  { text: '현실의 침대 위 마이코가 갑자기 몸을 비튼다. 웃는 얼굴 그대로 숨을 몰아쉰다.' },
  { say: '마이코', text: '(잠꼬대) 하하… 한 바퀴만 더… 하루한테… 가야 하는데… 한 바퀴만…' },
  { overlay: 'carousel', state: 'spin' },
  { text: '꿈속에서 회전목마가 돌기 시작한다. 마이코가 목마에 올라탄다. 붉은 소매가 손을 흔든다.' },
  { sfx: 'laugh', wait: 20 },
  { text: '(아주 가까이서) 웃음소리.' },
  { say: '???', text: '후후.' },
  { face: 'reke', dir: 'up' },
  { text: '레케가 고개를 든다. 꿈 풍경 속, 붉은 드레스 자락이 회전목마 뒤로 돌아 사라진다.' },
  { text: '레케가 벽으로 한 걸음 다가선다. 장갑 낀 손이 벽에 닿는다.' },
  { text: '단단하다. 그냥 벽이다. 저 너머로는 갈 수 없다.' },
  { cutin: 'fist' },
  { text: '레케의 손이 벽 위에서 주먹이 된다.' },
  { say: '레케', text: '……거기 있었군.' },
  { wait: 30 },
  { notice: '어머. 손님이 오셨네요.', time: 130 },
  { notice: '미안해요, 지금은 공연 중이라.', time: 130 },
  { overlay: 'carousel', state: 'burst' },
  { sfx: 'shatter' },
  { shake: 3, time: 14 },
  { text: '회전목마의 전구가 한꺼번에 터진다.' },
  { overlay: false, time: 24 },
  { text: '꿈 풍경이 찢어지듯 사라진다. 병실이 원래대로 돌아온다.' },
  { decor: 'ribbon507', state: 'hide' },
  { text: '그런데 리본은 레케의 손안에 있다. 마이코의 손목에서 풀려 있다.' },
  { clue: 's2_ribbon' },
  { giveItem: 'ribbon' },
  { flag: 's2_리본' },
  { text: '마이코의 웃음이 사라진다. 처음으로, 다른 환자들처럼 이마에 식은땀이 맺힌다.' },
  { say: '마이코', text: '(잠꼬대) ……하루?' },
  { text: '레케가 리본을 쥔 손을 내려다본다.' },
  { goto: 'ch1_s2_escape_start' },
];
DATA.script.ch1_s2_maiko_after = [
  { text: '마이코의 이마에 식은땀이 맺혀 있다. 손목에는 이제 아무것도 없다.' },
];

// 복도의 웃음소리 → 목표 「탈출」
DATA.script.ch1_s2_escape_start = [
  { sfx: 'laugh', wait: 20 },
  { text: '복도 쪽에서 소리. 비명이 아니다. 웃음소리다. 여러 사람의.' },
  { move: 'reke', to: [11, 11], speed: 2.4 },
  { face: 'reke', dir: 'up' },
  { cam: [11, 8], time: 40 },
  { text: '레케가 문틈으로 복도를 본다.' },
  { flag: { s2_탈출: true, s2_교대중: false, s2_교대끝: true } },
  { timer: 'shift', stop: true },
  { text: '몽유 환자들이 전부 507호 쪽을 향해 서 있다. 눈은 감은 채. 모두가 같은 얼굴로 웃고 있다.' },
  { text: '그 사이로 악몽 주령들이 부풀어 오른다. 환자들의 그림자에서 새로 기어 나오는 것도 있다.' },
  { alertAll: '경계 — 병동 전체' },
  { hud: '경계 — 병동 전체' },
  { objective: '탈출' },
  { dreamTiles: 'grow', from: [11, 8], n: 0 },
  { edgeWave: true },
  { cam: 'reke', time: 30 },
  { tutorial: [
    '꿈이 병동으로 새어 나왔습니다. 악몽 주령이 늘어나고, 환자들이 507호 쪽으로 몰려듭니다.',
    '비상계단까지 빠져나가세요. 붙잡히면 전투가 시작됩니다.',
  ], id: 'escape' },
  { timer: 'escape', sec: 'escapeLimitSec', label: '복도가 막히기까지', script: 'ch1_s2_escape_block' },
  { bgm: 'ward' },
  { checkpoint: 'escape', label: '탈출 시작' },
];

// ───────────── 2-6. 탈출 ─────────────
// 게임 안 2분이 지나 복도가 막힘 → 강제 전투 → 환자 이동이 잠깐 멈춰 길이 열림
DATA.script.ch1_s2_escape_block = [
  { text: '환자들이 복도를 메웠다. 그 사이로 부풀어 오른 악몽 주령들이 길을 막는다.' },
  { alarm: true },
  { battle: 'ward_block', forced: true },
  { alarm: false },
  { walkers: 'home' },
  { text: '환자들의 발이 잠깐 멈춘다. 그 틈으로 길이 열렸다.' },
];

// 간호사 스테이션을 지날 때
DATA.script.ch1_s2_escape_nurse = [
  { if: '적:nurse == 0', then: [
    { cam: 'nurse', time: 24 },
    { text: '졸던 간호사가 고개를 든다. 눈을 뜬다. 하지만 레케를 보지 않는다.' },
    { text: '간호사의 눈이 멍하다. 입가에 같은 웃음.' },
    { say: '간호사', text: '…놀이가 아직, 안 끝났어.' },
    { text: '간호사가 다시 책상에 엎드린다. 잠들었다.' },
    { think: '깨어 있는 사람까지.' },
    { cam: 'reke', time: 24 },
  ] },
];

// 5층 비상계단 문
DATA.script.ch1_s2_from_5f = [
  { if: 's2_탈출', then: [{ call: 'ch1_s2_escape_door' }, { end: true }] },
  { fade: 'out', time: 14 },
  { sfx: 'door' },
  { mapGo: 'stage2_stairs', at: [4, 2], dir: 'down' },
  { fade: 'in', time: 14 },
];
// 탈출: 비상계단 문을 닫는 순간
DATA.script.ch1_s2_escape_door = [
  { timer: 'escape', stop: true },
  { fade: 'out', time: 10 },
  { sfx: 'door' },
  { mapGo: 'stage2_stairs', at: [4, 2], dir: 'down' },
  { flag: 's2_계단문' },
  { alertAll: false },
  { edgeWave: false },
  { bgm: false },
  { fade: 'in', time: 20 },
  { text: '비상계단 문을 닫는 순간, 문 너머의 웃음소리가 뚝 끊긴다.' },
  { text: '계단 벽의 크레파스 낙서도 없다. 비상등만 초록으로 깜빡인다.' },
  { pose: 'reke', as: 'crouch' },
  { text: '레케가 문에 등을 기대고 한 번 숨을 내쉰다. 옷깃 너머로 하얀 입김.' },
  { pose: 'reke', as: 'stand' },
  { text: '손안의 리본을 다시 본다. 아직 있다.' },
  { objective: '탈출 — 1층 열린 창문으로', notice: false },
  { bgm: 'night' },
];

// 1층으로 내려왔을 때 (탈출)
DATA.script.ch1_s2_escape_1f = [
  { flag: 's2_1층내려옴' },
  { cam: [7, 11], time: 40 },
  { text: '교대한 경비원 둘이 정문에 서서 하품을 한다.' },
  { cam: 'reke', time: 40 },
  { text: '레케가 온 길로 돌아간다. 열린 창문.' },
];

// 열린 창문으로 나감 → 결과
DATA.script.ch1_s2_exit = [
  { fade: 'out', time: 20 },
  { warp: 'reke', to: [28, 16], dir: 'down' },
  { cam: 'reke' },
  { fade: 'in', time: 20 },
  { text: '레케가 온 길, 열린 창문으로 나간다.' },
  { if: '적:guardA == 1 || 적:guardB == 1 || 적:guardC == 1 || 적:guardD == 1', then: [
    { text: '소파 뒤의 경비원이 잠꼬대한다.' },
    { say: '경비원', text: '…다섯 시에 깨워 줘…' },
    { text: '그냥 자는 것처럼 보인다.' },
  ] },
  { fade: 'out', time: 40 },
  { stageEnd: true },
  { result: true },
  { goto: 'ch1_s2_after' },
];

// ───────────── 2-7. 새벽의 보고 ─────────────
DATA.script.ch1_s2_after = [
  { fade: 'out', time: 1 },
  { hud: false },
  { mapGo: 'stage2_store', at: [6, 5], dir: 'right' },
  { bgm: 'night' },
  { cam: [9, 5], time: 0 },
  { fade: 'in', time: 50 },
  { text: '새벽 4시. 병원에서 두 블록 떨어진 편의점 앞. 이지치의 차.' },
  { move: 'reke', to: [9, 5], speed: 2.4 },
  { text: '이지치가 조수석 창문을 내리고, 레케가 그 앞에 선다. 레케가 리본을 내민다.' },
  { say: '이지치', text: '이게… 환자분 손목에?' },
  { takeItem: 'ribbon' },
  { text: '이지치가 손수건 위에 리본을 받는다. 안경 너머로 오래 들여다본다.' },
  { say: '이지치', text: '잔예가… 없습니다. 이상하네요. 주구도 아니고, 그냥 리본입니다.' },
  { say: '이지치', text: '그냥 리본인데, 간호 일지대로라면 떼어 내도 다음 날 다시 묶여 있었다는 거죠.' },
  { say: '레케', text: '떼어 냈다.' },
  { say: '이지치', text: '네?' },
  { say: '레케', text: '다시 묶이는지. 확인해.' },
  { say: '이지치', text: '아, 네! 병원 쪽에 협조하는 분을 통해서 확인해 보겠습니다.' },
  // 512호 환자를 구하지 않았다면 (s2_512_구조 가 거짓)
  { if: '!s2_512_구조', then: [
    { say: '이지치', text: '그리고 512호 환자분이 새벽에 갑자기 호흡 곤란이 와서 중환자실로 옮겨지셨답니다. 다행히 생명엔 지장이 없다고.' },
    { text: '레케가 대답하지 않는다. 시선만 아주 잠깐 아래로 내려간다.' },
  ] },
  { sfx: 'tap', wait: 30 },
  { text: '이지치의 휴대폰이 울린다. 이지치가 받는다.' },
  { say: '이지치', text: '네, 이지치입니다. …네? 그 주소요?' },
  { text: '이지치가 조수석에 놓인 하가의 공책을 급히 펼친다. 손가락이 동그라미 친 주소 하나에서 멈춘다.' },
  { text: '「잠든 사람 있음. 악몽 주령 多」「3일째 안 깸」' },
  { say: '이지치', text: '…언제부터요. …네. 네, 알겠습니다. 근처 접근 막아 주세요. 일반인은 절대 들이지 마시고요.' },
  { text: '이지치가 전화를 끊는다. 얼굴이 하얗다.' },
  { say: '이지치', text: '하가의 공책에 있던 주소 중 하나입니다. 스기나미의 오래된 단독주택이요.' },
  { say: '이지치', text: '거기 사는 분이 열흘 가까이 잠들어 계신데, 가족이 병원에 안 보내고 집에서 돌보고 있었답니다.' },
  { say: '이지치', text: '그런데 오늘 새벽부터 그 집 주변에서 주령 반응이 갑자기 늘고 있대요. 지금까지 본 것 중에 제일 많이.' },
  { say: '이지치', text: '시간이 딱… 미도카와 씨가 리본을 떼어 낸 무렵부터입니다.' },
  { text: '레케의 손안. 아무것도 없다. 리본은 이미 이지치에게 건넸다.' },
  { cutin: 'fist' },
  { text: '그런데 레케가 주먹을 쥔다.' },
  { think: '놀이를 방해받았다.' },
  { think: '……그래서 다른 곳을 연 것이다.' },
  { say: '레케', text: '주소.' },
  { say: '이지치', text: '공책에 있는 그대로입니다. 지도 보내 드릴게요. 저도 같이—' },
  { move: 'reke', to: [0, 5], speed: 2.6, wait: false },
  { text: '레케는 이미 걷고 있다. 하늘이 아주 조금 밝아지기 시작한다.' },
  { hide: 'reke', fade: 30 },
  { say: '이지치', text: '(혼잣말) …잠은 언제 주무시는 걸까, 저분.' },
  { fade: 'out', time: 60 },
  { stage: 'stage3' },
];
