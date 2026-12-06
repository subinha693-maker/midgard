// 육성 데이터: 스케줄, 가게, 선물, 화제, 인물 취향, 호감도 단계 이벤트, 육성 기간.
// 수치는 1차 제안값 (밸런스 단계에서 조정). 취향은 기획서 초안대로이며 공식 프로필과 다를 수 있음.
// 대사는 전부 오리지널. 검수 전이라 // TODO 대사 검수

import type { ItemDef, Line, PeriodDef, PersonDef, ScheduleDef, TrainingData } from '../engine/training';
import { periodsExt } from './story/periods-ext';

const CLASSMATES = ['itadori', 'fushiguro', 'kugisaki'] as const;

const SCHEDULES: ScheduleDef[] = [
  {
    kind: 'class',
    label: '수업',
    desc: '결계술·술식이 조금 오른다. 동급생과 담임을 만날 수 있다.',
    options: [
      { id: 'theory', label: '주술학 이론', desc: '술식 ↑ 결계술 ↑(조금)', gains: { technique: 12, barrier: 4 }, stress: 6, meet: { chars: [...CLASSMATES, 'gojo'], chance: 0.45 } },
      { id: 'barrier', label: '결계술 실습', desc: '결계술 ↑', gains: { barrier: 16, technique: 3 }, fatigue: 4, stress: 6, meet: { chars: [...CLASSMATES, 'gojo'], chance: 0.45 } },
      { id: 'general', label: '일반 교과', desc: '스트레스가 적다. 동급생을 만나기 쉽다', gains: {}, stress: 2, meet: { chars: [...CLASSMATES], chance: 0.7 } },
    ],
  },
  {
    kind: 'train',
    label: '훈련',
    desc: '고른 스탯이 크게 오른다. 피로·스트레스가 쌓인다.',
    options: [
      { id: 'strength', label: '근력 단련', desc: '근력 ↑↑', gains: { strength: 22 }, fatigue: 16, stress: 7 },
      { id: 'stamina', label: '체력 단련', desc: '체력 ↑↑', gains: { stamina: 22 }, fatigue: 18, stress: 6 },
      { id: 'energy', label: '주력 단련', desc: '주력량 ↑↑', gains: { energy: 22 }, fatigue: 14, stress: 8 },
      { id: 'technique', label: '술식 수련 (은기척골)', desc: '술식 ↑↑', gains: { technique: 22 }, fatigue: 12, stress: 9 },
      { id: 'spar', label: '대련', desc: '근력 ↑ 술식 ↑ · 상대를 고른다', gains: { strength: 13, technique: 8 }, fatigue: 18, stress: 8, partner: 'spar' },
    ],
  },
  {
    kind: 'mission',
    label: '임무',
    desc: '다섯 스탯이 고루 조금 오르고 보수를 받는다. 실패하면 부상.',
    options: [
      { id: 'm4', label: '4급 주령 퇴치', gains: { technique: 4, energy: 4, barrier: 4, stamina: 4, strength: 4 }, fatigue: 14, stress: 5, mission: { rank: '4급', difficulty: 0, reward: 2000 }, partner: 'mission' },
      { id: 'm3', label: '3급 주령 퇴치', gains: { technique: 7, energy: 7, barrier: 7, stamina: 7, strength: 7 }, fatigue: 18, stress: 6, mission: { rank: '3급', difficulty: 60, reward: 4000 }, partner: 'mission' },
      { id: 'm2', label: '2급 주령 퇴치', gains: { technique: 11, energy: 11, barrier: 11, stamina: 11, strength: 11 }, fatigue: 22, stress: 8, mission: { rank: '2급', difficulty: 150, reward: 7000 }, partner: 'mission' },
      { id: 'm1', label: '1급 주령 퇴치', gains: { technique: 16, energy: 16, barrier: 16, stamina: 16, strength: 16 }, fatigue: 28, stress: 10, mission: { rank: '1급', difficulty: 280, reward: 12000 }, partner: 'mission' },
      { id: 'm0', label: '특급 주령 퇴치', gains: { technique: 22, energy: 22, barrier: 22, stamina: 22, strength: 22 }, fatigue: 34, stress: 14, mission: { rank: '특급', difficulty: 420, reward: 20000 }, partner: 'mission' },
    ],
  },
  {
    kind: 'outing',
    label: '외출',
    desc: '스트레스가 내려간다. 가게에서 선물을 살 수 있다. (평일은 금요일만)',
    options: [
      { id: 'museum', label: '미술관', desc: '입장료 1,000엔 · 미학 보너스 기회', cost: 1000, stress: -25, fatigue: -5, aestheticChance: 0.25, meet: { chars: ['fushiguro', 'nanami', 'gojo'], chance: 0.35 } },
      { id: 'bookstore', label: '서점', stress: -15, shop: 'bookstore', meet: { chars: ['fushiguro', 'nanami', 'itadori'], chance: 0.45 } },
      { id: 'kimono', label: '기모노 가게', stress: -18, shop: 'kimono', meet: { chars: ['kugisaki', 'gojo'], chance: 0.45 } },
      { id: 'downtown', label: '번화가', stress: -20, shop: 'downtown', meet: { chars: ['itadori', 'kugisaki', 'maki'], chance: 0.5 } },
      { id: 'dessert', label: '디저트 가게', stress: -20, shop: 'dessert', meet: { chars: ['gojo', 'nanami', 'itadori', 'kugisaki'], chance: 0.5 } },
    ],
  },
  {
    kind: 'rest',
    label: '휴식',
    desc: '피로·스트레스가 풀린다. 누가 기숙사로 찾아올 수도 있다.',
    options: [
      { id: 'paint', label: '그림 그리기', desc: '초상화 한 장 (선물용)', fatigue: -15, stress: -12, paint: true },
      { id: 'tea', label: '다도', desc: '스트레스 ↓↓', fatigue: -15, stress: -28 },
      { id: 'sleep', label: '잠', desc: '피로 ↓↓', fatigue: -42, stress: -8 },
    ],
  },
];

const ITEMS: ItemDef[] = [
  { id: 'movie_ticket', label: '영화 티켓', price: 1800 },
  { id: 'big_snack', label: '큰 사이즈 간식', price: 600 },
  { id: 'bunko', label: '문고본', price: 900 },
  { id: 'ginger_bento', label: '생강구이 도시락', price: 1000 },
  { id: 'cosmetics', label: '브랜드 화장품', price: 5000 },
  { id: 'accessory', label: '은 비녀', price: 3000 },
  { id: 'weapon_care', label: '무기 손질 도구', price: 3500 },
  { id: 'sports_gear', label: '운동용품', price: 2500 },
  { id: 'fine_dessert', label: '고급 디저트', price: 3000 },
  { id: 'snack', label: '과자', price: 400 },
  { id: 'handmade_bread', label: '수제 빵', price: 1200 },
  { id: 'good_tie', label: '좋은 넥타이', price: 4500 },
  { id: 'ugly_keyholder', label: '번쩍이는 캐릭터 키홀더', price: 300, ugly: true },
  { id: 'ugly_mug', label: '눈알 무늬 머그컵', price: 800, ugly: true },
  // 장비: 사면 바로 스탯이 오르고 하나만 살 수 있다
  { id: 'whetstone', label: '고급 숫돌', price: 6000, kind: 'gear', effect: { stats: { strength: 20 } }, desc: '근력 +20' },
  { id: 'talisman', label: '수련용 부적', price: 6000, kind: 'gear', effect: { stats: { technique: 20 } }, desc: '술식 +20' },
  { id: 'rosary', label: '주력 염주', price: 6000, kind: 'gear', effect: { stats: { energy: 20 } }, desc: '주력량 +20' },
  { id: 'barrier_book', label: '결계 교본', price: 5000, kind: 'gear', effect: { stats: { barrier: 20 } }, desc: '결계술 +20' },
  { id: 'wrist_guard', label: '주구 손목 보호대', price: 5000, kind: 'gear', effect: { stats: { stamina: 20 } }, desc: '체력 +20' },
  // 회복: 가방에 넣어 두고 쓴다 (칸을 쓰지 않음)
  { id: 'tonic', label: '피로 회복제', price: 1500, kind: 'heal', effect: { fatigue: -30 }, desc: '피로 −30' },
  { id: 'herb_tea', label: '한방 차', price: 1200, kind: 'heal', effect: { stress: -25 }, desc: '스트레스 −25' },
  { id: 'onsen_ticket', label: '온천 이용권', price: 4000, kind: 'heal', effect: { fatigue: -40, stress: -40 }, desc: '피로·스트레스 −40' },
];

const SHOPS = [
  { id: 'gear', label: '주구점', items: ['whetstone', 'talisman', 'rosary', 'barrier_book', 'wrist_guard'] },
  { id: 'pharmacy', label: '약방', items: ['tonic', 'herb_tea', 'onsen_ticket'] },
  { id: 'bookstore', label: '서점', items: ['bunko', 'movie_ticket', 'ugly_keyholder'] },
  { id: 'kimono', label: '기모노 가게', items: ['accessory', 'good_tie', 'cosmetics'] },
  { id: 'downtown', label: '번화가', items: ['movie_ticket', 'big_snack', 'sports_gear', 'weapon_care', 'cosmetics', 'ugly_mug', 'ugly_keyholder'] },
  { id: 'dessert', label: '디저트 가게', items: ['fine_dessert', 'snack', 'handmade_bread', 'ginger_bento', 'big_snack'] },
];

const TOPICS = [
  { id: 'movie', label: '영화' },
  { id: 'sports', label: '운동' },
  { id: 'food', label: '먹을 것' },
  { id: 'books', label: '책' },
  { id: 'animals', label: '동물' },
  { id: 'fashion', label: '패션' },
  { id: 'shopping', label: '쇼핑' },
  { id: 'gourmet', label: '도쿄 맛집' },
  { id: 'weapons', label: '무기' },
  { id: 'training', label: '단련' },
  { id: 'sweets', label: '단것' },
  { id: 'students', label: '학생들 이야기' },
  { id: 'bread', label: '빵' },
  { id: 'balance', label: '일과 휴식' },
  { id: 'art', label: '그림' },
  { id: 'weather', label: '날씨' },
  { id: 'music', label: '음악' },
  { id: 'family', label: '가족 이야기' },
  { id: 'clan', label: '주술 가문 이야기' },
  { id: 'hometown', label: '고향 이야기' },
  { id: 'higherups', label: '상층부 이야기' },
  { id: 'overtime', label: '야근 이야기' },
];

// 대사 전부 // TODO 대사 검수
const PEOPLE: PersonDef[] = [
  {
    id: 'itadori',
    name: '이타도리',
    likedTopics: ['movie', 'sports', 'food'],
    dislikedTopics: ['family'],
    favGifts: ['movie_ticket'],
    likedGifts: ['big_snack'],
    dislikedGifts: [],
    likeLines: {
      movie: '영화? 좋지! 요즘 극장 가고 싶은데 표값이 아까워서… 누가 표 주면 바로 간다.',
      sports: '몸 쓰는 거면 다 좋아. 다음에 같이 뛸래? 너 은근 빠르잖아.',
      food: '배고파지는 얘기 하지 마… 아니 해. 큰 거, 양 많은 거면 뭐든 좋아.',
    },
    topicGiftHint: { movie: 'movie_ticket', food: 'big_snack' },
    dislikeLines: { family: '…할아버지 얘기는, 아직 좀. 미안.' },
    neutralLines: ['오, 그래? 그런 것도 있구나.', '사츠키는 진짜 별걸 다 아네.'],
    giftLines: {
      fav: '진짜? 이거 보고 싶었던 거야! 같이 갈래? 아, 아니 혼자 줘도 고맙고!',
      like: '오오, 이거 맛있는 거잖아. 잘 먹을게!',
      normal: '고마워! 잘 쓸게.',
      dislike: '어… 응, 고마워. 마음만 받을게.',
      painting: '이거 나야? 와, 나 이렇게 멋있게 생겼어? 방에 걸어 둘게!',
    },
    milestones: {
      20: [
        { speaker: '이타도리', text: '사츠키, 너 밥 먹을 때 꼭 젓가락 각도 재더라.' },
        { speaker: '사츠키', text: '선이 예쁘게 떨어지는 각도가 있거든.' },
        { speaker: '이타도리', text: '그거 나도 가르쳐 줘. 아니, 그냥 같이 먹자.' },
      ],
      40: [
        { speaker: '', text: '임무가 끝난 뒤, 이타도리가 말없이 사츠키의 칼집을 들어 주었다.' },
        { speaker: '이타도리', text: '무겁잖아. 너 손목 아까부터 감싸고 있던데.' },
        { speaker: '사츠키', text: '…보고 있었어?', inner: false },
      ],
      60: [
        { speaker: '이타도리', text: '나, 사람을 제대로 죽게 하고 싶어. 그게 무슨 말인지 아직 다 모르겠지만.' },
        { speaker: '사츠키', text: '끝이 아름다워야 한다는 거라면, 조금은 알아.' },
        { speaker: '이타도리', text: '그럼 둘이 같이 알아 가면 되겠네.' },
      ],
      80: [
        { speaker: '', text: '노을 진 운동장. 이타도리가 사츠키의 스케치북을 조심스레 넘긴다.' },
        { speaker: '이타도리', text: '여기 나 엄청 많다.' },
        { speaker: '사츠키', text: '그리기 좋은 얼굴이라서. …그것만은 아니지만.', inner: false },
      ],
    },
    support: '"사츠키, 비켜!" 이타도리의 주먹이 정면을 뚫었다.',
  },
  {
    id: 'fushiguro',
    name: '후시구로',
    likedTopics: ['books', 'animals'],
    dislikedTopics: ['clan'],
    favGifts: ['bunko'],
    likedGifts: ['ginger_bento'],
    dislikedGifts: ['ugly_keyholder'],
    likeLines: {
      books: '…읽던 문고본이 마침 끝났어. 다음 걸 아직 못 골랐고.',
      animals: '개는 좋아. 말이 없어서. …식식은 개 이야기에 넣지 마.',
    },
    topicGiftHint: { books: 'bunko' },
    dislikeLines: { clan: '그 집안 얘기라면 할 말 없어.' },
    neutralLines: ['그래.', '…생각해 볼게.', '넌 이상한 데서 진지하네.'],
    giftLines: {
      fav: '…이 작가, 어떻게 알았어. 고마워. 진짜로.',
      like: '생강 들어간 거네. …잘 먹을게.',
      normal: '고마워.',
      dislike: '…이건 좀. 아니, 받기는 할게.',
      painting: '내가 이런 표정을 하고 있었나. …나쁘지 않네.',
    },
    milestones: {
      20: [
        { speaker: '후시구로', text: '너, 아까 그 주령 벨 때 일부러 한 박자 늦췄지.' },
        { speaker: '사츠키', text: '그 각도가 더 예뻐서.' },
        { speaker: '후시구로', text: '…위험하니까 그러지 마. 예뻐도.' },
      ],
      40: [
        { speaker: '', text: '도서실 구석, 후시구로가 사츠키 몫의 의자를 하나 빼 두었다.' },
        { speaker: '후시구로', text: '여기 조용해. 그림 그려도 돼.' },
      ],
      60: [
        { speaker: '후시구로', text: '나는 내가 구하고 싶은 사람만 구해. 불공평하게.' },
        { speaker: '사츠키', text: '나도 내가 아름답다고 생각하는 것만 그려. 똑같네.' },
        { speaker: '후시구로', text: '…그럼 너도 그 안에 넣어 둘게.' },
      ],
      80: [
        { speaker: '', text: '밤의 기숙사 복도. 옥견이 사츠키의 발치에 앉아 꼬리를 흔든다.' },
        { speaker: '후시구로', text: '그 녀석이 먼저 따르는 사람은 처음이야.' },
        { speaker: '사츠키', text: '주인을 닮았나 봐.' },
      ],
    },
    support: '바닥의 그림자에서 옥견이 뛰쳐나와 적의 다리를 물었다.',
  },
  {
    id: 'kugisaki',
    name: '쿠기사키',
    likedTopics: ['fashion', 'shopping', 'gourmet'],
    dislikedTopics: ['hometown'],
    favGifts: ['cosmetics'],
    likedGifts: ['accessory'],
    dislikedGifts: ['ugly_keyholder', 'ugly_mug'],
    likeLines: {
      fashion: '너 기모노 입으면 태가 나더라. 근데 립은 좀 바꿔. 화장품 얘기면 밤새 할 수 있어.',
      shopping: '쇼핑? 당연히 가지. 액세서리 하나 사려고 찜해 둔 데 있어.',
      gourmet: '도쿄 맛집 리스트 있어. 디저트 가게부터 정복할 거야.',
    },
    topicGiftHint: { fashion: 'cosmetics', shopping: 'accessory' },
    dislikeLines: { hometown: '시골 얘기 꺼내지 마. 나 이제 도쿄 사람이야.' },
    neutralLines: ['흐응, 그렇구나.', '그건 그렇고 너 머리끈 예쁘다.'],
    giftLines: {
      fav: '헐, 이거 한정판이잖아! 사츠키, 너 진짜 센스 있다!',
      like: '오, 비녀? 안목 좋네. 하고 다닐게.',
      normal: '음, 고마워.',
      dislike: '…이거 뭐야? 너 이런 거 고르는 애였어?',
      painting: '나 이렇게 예쁘게 그려 준 거야? …당연하지만, 고마워.',
    },
    milestones: {
      20: [
        { speaker: '쿠기사키', text: '야, 너 옷 고르는 눈은 있더라. 다음 쇼핑 같이 가.' },
        { speaker: '사츠키', text: '예쁜 것만 고르면 돼.' },
      ],
      40: [
        { speaker: '', text: '여자 기숙사 방. 쿠기사키가 사츠키 머리를 마음대로 땋고 있다.' },
        { speaker: '쿠기사키', text: '가만있어. 너 원판이 좋아서 만질 맛 나.' },
      ],
      60: [
        { speaker: '쿠기사키', text: '나는 나를 좋아하는 나로 살 거야. 너도 그래 보여서 좋아.' },
        { speaker: '사츠키', text: '나는 내가 아름답다고 생각하는 나로.' },
        { speaker: '쿠기사키', text: '그거 결국 같은 말이야.' },
      ],
      80: [
        { speaker: '', text: '번화가 쇼윈도 앞. 두 사람이 같은 비녀를 하나씩 샀다.' },
        { speaker: '쿠기사키', text: '맞춤이다. 잃어버리면 죽는다.' },
      ],
    },
    support: '"공명!" 쿠기사키의 못이 적의 그림자에 박혔다.',
  },
  {
    id: 'maki',
    name: '마키',
    likedTopics: ['weapons', 'training'],
    dislikedTopics: ['clan'],
    favGifts: ['weapon_care'],
    likedGifts: ['sports_gear'],
    dislikedGifts: ['cosmetics'],
    likeLines: {
      weapons: '칼 얘기면 좋아. 손질 도구가 슬슬 닳았는데 좋은 걸 못 찾았어.',
      training: '단련은 배신 안 해. 운동용품 새로 바꿀 때가 됐는데.',
    },
    topicGiftHint: { weapons: 'weapon_care', training: 'sports_gear' },
    dislikeLines: { clan: '가문 얘기 꺼낼 거면 저리 가.' },
    neutralLines: ['그래서?', '흠. 너 그 얘기할 때 칼 잡은 손 풀어라.'],
    giftLines: {
      fav: '…이거 좋은 거다. 잘 아네. 다음 대련 때 봐주진 않는다.',
      like: '쓸 만하네. 고맙다.',
      normal: '어, 고마워.',
      dislike: '이런 거 바를 시간 있으면 한 번 더 휘두른다.',
      painting: '내 칼끝이 이렇게 보여? …나쁘지 않네.',
    },
    milestones: {
      20: [
        { speaker: '마키', text: '너 칼 쥐는 법은 가문식인데, 휘두르는 건 네 거네.' },
        { speaker: '사츠키', text: '선배가 처음으로 알아봤어요.' },
      ],
      40: [
        { speaker: '', text: '새벽 훈련장. 마키가 말없이 목검 하나를 사츠키에게 던졌다.' },
        { speaker: '마키', text: '매일 이 시간. 안 나오면 끝이다.' },
      ],
      60: [
        { speaker: '마키', text: '가문이 너한테 뭘 시키든, 네 칼은 네가 정해.' },
        { speaker: '사츠키', text: '선배처럼요?' },
        { speaker: '마키', text: '나보다 잘하라고.' },
      ],
      80: [
        { speaker: '', text: '해 질 녘. 대련이 끝나고 두 사람이 나란히 칼을 닦는다.' },
        { speaker: '마키', text: '너랑 하는 대련은 지루하지가 않아.' },
        { speaker: '사츠키', text: '선배 칼끝은 언제 봐도 그리고 싶어요.' },
      ],
    },
    support: '마키가 봉을 던져 적의 균형을 무너뜨렸다. "지금이다."',
  },
  {
    id: 'gojo',
    name: '고죠',
    likedTopics: ['sweets', 'students'],
    dislikedTopics: ['higherups'],
    favGifts: ['fine_dessert'],
    likedGifts: ['snack'],
    dislikedGifts: [],
    likeLines: {
      sweets: '단 거? 최고지. 특히 비싼 디저트. 학생이 사 주면 두 배로 맛있어.',
      students: '우리 애들 얘기? 하루 종일 할 수 있지. 너도 포함이야.',
    },
    topicGiftHint: { sweets: 'fine_dessert', students: 'snack' },
    dislikeLines: { higherups: '아, 그 노인네들 얘기는 디저트 맛 떨어지니까 패스.' },
    neutralLines: ['오~ 그래?', '사츠키는 진지할 때 표정이 좋아.'],
    giftLines: {
      fav: '이거 그 가게 거잖아! 선생님 감동했어. 진짜로.',
      like: '과자다~. 수업 시간에 몰래 먹을게.',
      normal: '고마워~ 잘 받을게.',
      dislike: '음, 마음은 받을게.',
      painting: '눈가리개 그린 거 맞지? …아니, 그 아래까지 그렸네. 무섭다, 우리 학생.',
    },
    milestones: {
      20: [
        { speaker: '고죠', text: '사츠키, 수업 중에 내 옆얼굴 그리고 있었지?' },
        { speaker: '사츠키', text: '선이 좋아서요. 말이 많은 건 빼고.' },
      ],
      40: [
        { speaker: '고죠', text: '가문에서 뭐라고 하든 여기선 그냥 학생이야. 기억해 둬.' },
        { speaker: '사츠키', text: '…그 말, 그려 둘게요.' },
      ],
      60: [
        { speaker: '', text: '옥상. 고죠가 디저트 상자를 둘로 나눴다.' },
        { speaker: '고죠', text: '강해져. 너희가 강해지면, 나는 좀 덜 외로워.' },
      ],
      80: [
        { speaker: '고죠', text: '네가 그리는 세상, 나도 보고 싶어. 끝까지 그려.' },
        { speaker: '사츠키', text: '선생님도 그 안에 넣을게요.' },
      ],
    },
    support: '어디선가 손가락 하나가 튕겼다. 적이 그대로 벽에 처박혔다. "지원 요청 접수~"',
  },
  {
    id: 'nanami',
    name: '나나미',
    likedTopics: ['bread', 'balance'],
    dislikedTopics: ['overtime'],
    favGifts: ['handmade_bread'],
    likedGifts: ['good_tie'],
    dislikedGifts: ['ugly_keyholder', 'ugly_mug'],
    likeLines: {
      bread: '빵은 좋습니다. 특히 반죽부터 손으로 만든 것. 단골 가게가 문을 닫아서 아쉽군요.',
      balance: '일은 일, 쉼은 쉼입니다. 넥타이를 고르는 시간이 하루의 경계죠.',
    },
    topicGiftHint: { bread: 'handmade_bread', balance: 'good_tie' },
    dislikeLines: { overtime: '그 단어는 듣는 것만으로 근무시간이 늘어나는 기분입니다.' },
    neutralLines: ['그렇군요.', '학생은 학생답게, 무리하지 마십시오.'],
    giftLines: {
      fav: '…이건 제대로 구운 빵이군요. 감사합니다. 퇴근 후에 먹겠습니다.',
      like: '좋은 색이군요. 내일 매겠습니다.',
      normal: '감사합니다.',
      dislike: '…성의는 받겠습니다.',
      painting: '저를 이렇게 그리셨군요. 피곤해 보이는 건… 사실이니 괜찮습니다.',
    },
    milestones: {
      20: [
        { speaker: '나나미', text: '임무 보고서, 깔끔하더군요. 학생치고는.' },
        { speaker: '사츠키', text: '선은 깔끔해야 예쁘니까요.' },
      ],
      40: [
        { speaker: '나나미', text: '정시입니다. 오늘은 여기까지. 학생도 쉬십시오.' },
        { speaker: '', text: '나나미가 빵 봉투에서 하나를 꺼내 사츠키에게 건넸다.' },
      ],
      60: [
        { speaker: '나나미', text: '주술사는 쓰레기 같은 일입니다. 그래도 하는 이유가 있다면, 그건 지키십시오.' },
        { speaker: '사츠키', text: '저한텐 아름다운 끝이에요.' },
        { speaker: '나나미', text: '…좋은 이유군요.' },
      ],
      80: [
        { speaker: '나나미', text: '언젠가 바다가 보이는 곳에서 살고 싶습니다. 학생은요?' },
        { speaker: '사츠키', text: '그 바다를 그리고 싶어요.' },
      ],
    },
    support: '"7:3." 나나미의 칼날이 정확히 그 비율에 떨어졌다.',
  },
];

export const TRAINING: TrainingData = {
  schedules: SCHEDULES,
  items: ITEMS,
  shops: SHOPS,
  topics: TOPICS,
  people: PEOPLE,
  periods: [] as PeriodDef[],
};

// 월은 원작 흐름에 맞춘 대략값 (추측)
TRAINING.periods.push(
    {
      id: 'p1_enroll',
      month: 4,
      away: { nanami: '아직 만난 적이 없다' },
      title: '입학 직후',
      weeks: 1,
      available: { itadori: '', fushiguro: '', kugisaki: '', maki: '', gojo: '' },
      missionRanks: ['4급'],
    },
    {
      id: 'p2_first',
      month: 5,
      away: { nanami: '아직 만난 적이 없다' },
      title: '첫 임무 뒤',
      weeks: 2,
      available: { itadori: '', fushiguro: '', kugisaki: '', maki: '', gojo: '' },
      missionRanks: ['4급', '3급'],
    },
    {
      // 이타도리는 소년원 이후 모습을 감춘다
      id: 'p3_gap1',
      month: 6,
      away: { itadori: '소년원 이후 행방불명', nanami: '아직 만난 적이 없다' },
      title: '공백기 (1)',
      weeks: 2,
      available: { fushiguro: '', kugisaki: '', maki: '', gojo: '' },
      missionRanks: ['4급', '3급'],
    },
    {
      id: 'p4_gap2',
      month: 7,
      away: { itadori: '소년원 이후 행방불명' },
      title: '공백기 (2)',
      weeks: 2,
      available: { fushiguro: '', kugisaki: '', maki: '', gojo: '', nanami: '' },
      missionRanks: ['4급', '3급', '2급'],
    },
    {
      // 이타도리가 살아 있는 걸 숨겨 준 경우에만 몰래 만날 수 있다
      id: 'p5_exchange',
      month: 8,
      away: { itadori: '다들 죽은 줄 안다 (살아 있다는 걸 숨겨 줬다면 몰래 만날 수 있다)' },
      title: '교류회 준비',
      weeks: 5,
      available: { itadori: "choices.report == 'hide'", fushiguro: '', kugisaki: '', maki: '', gojo: '', nanami: '' },
      missionRanks: ['4급', '3급', '2급', '1급'],
    },
);

// 2차~5차 (스토리 데이터 묶음의 periods-ext)
const EXT_META: Record<string, Pick<PeriodDef, 'month' | 'away'>> = {
  p6_after: { month: 9 },
  p7_autumn: { month: 10 },
  p8_halloween: { month: 10, away: { itadori: '가문에 돌아가 있다', fushiguro: '가문에 돌아가 있다', kugisaki: '가문에 돌아가 있다', maki: '가문에 돌아가 있다', gojo: '가문에 돌아가 있다', nanami: '가문에 돌아가 있다' } },
  p9_culling: {
    month: 11,
    away: { gojo: '옥문강에 봉인되었다', kugisaki: '시부야 이후 의식 불명', nanami: '시부야에서 전사했다', itadori: '가문에 돌아가 있다', fushiguro: '가문에 돌아가 있다', maki: '가문에 돌아가 있다' },
  },
  p10_before_final: {
    month: 12,
    away: { fushiguro: '스쿠나에게 몸을 빼앗겼다', kugisaki: '시부야 이후 의식 불명', nanami: '시부야에서 전사했다' },
  },
};
for (const p of periodsExt) TRAINING.periods.push({ ...p, ...EXT_META[p.id] });

/** 대련 상대 (호감도 인물이 아닌 상대는 연출만) */
export const SPAR_PARTNERS = ['maki', '판다', '이누마키'];

/** 주간 결산·특수 상황 대사 // TODO 대사 검수 */
export const TRAINING_EVENTS: Record<'faint' | 'outburst' | 'clanWarning' | 'clanPraise' | 'forcedRest', Line[]> = {
  faint: [
    { speaker: '', text: '주말 밤, 기숙사 복도에서 사츠키가 쓰러졌다.' },
    { speaker: '이에이리', text: '과로야. 주술사는 몸이 밑천인데. 다음 주 첫 일정은 내가 지운다.' },
    { speaker: '사츠키', text: '…선이 흐려지는 건 싫으니까요. 쉴게요.' },
  ],
  forcedRest: [{ speaker: '', text: '의무실 침대. 이번 칸은 강제로 쉰다.' }],
  outburst: [
    { speaker: '', text: '밤. 사츠키는 그리던 그림을 찢었다. 그리고 기숙사 뒤에서 혼자 진검을 휘둘렀다.' },
    { speaker: '사츠키', text: '추해. 전부 추해. …나까지.', inner: true },
    { speaker: '', text: '손에 익은 건 결국 가문의 칼이었다. (성향이 가문 쪽으로 기울었다)' },
  ],
  clanWarning: [
    { speaker: '', text: '가문에서 편지가 왔다.' },
    { speaker: '가주', text: '고전 물이 너무 들었구나. 네가 누구의 칼인지 잊지 마라.' },
  ],
  clanPraise: [
    { speaker: '', text: '가문에서 편지와 함께 돈이 왔다. (용돈 +2,000엔)' },
    { speaker: '가주', text: '잘하고 있다. 그 칼을 계속 가문을 위해 갈아라.' },
  ],
};
