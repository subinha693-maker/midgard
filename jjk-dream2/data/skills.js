// 레케의 전투 스킬과 도구.
//  power: 공격력 배율 / hits: 타격 수 / evade: 다음 적 공격 회피율 덤(1턴) / reveal: 간파 지속(레케 차례 수)
DATA.skills = {
  renge:   { name: '체술: 연격', power: 0.62, hits: 2, desc: '기본 공격. 손날과 발로 두 번 친다.' },
  nagashi: { name: '체술: 흘려치기', power: 0.45, hits: 1, evade: 0.8, desc: '약하게 치고 자세를 낮춘다. 다음 적 공격을 크게 피하기 쉬워진다(1턴).' },
  kanpa:   { name: '간파', reveal: 2, desc: '적의 다음 행동을 읽어 머리 위에 보여 준다(2턴). 공격하지 않는다.' },
  yuanki:  { name: '유암귀', desc: '반드시 맞는다. 일반 적은 즉사, 보스는 최대 HP 의 40%. 쓰면 쿨타임(7분)이 시작된다.' },
};
DATA.items = {
  potion: { name: '회복약', heal: 120, desc: 'HP 를 120 회복한다.' },
  ribbon: { name: '빨간 리본', story: true, desc: '507호에서 떼어 낸 리본. 이지치에게 맡겼다가 돌려받았다.' },
};
