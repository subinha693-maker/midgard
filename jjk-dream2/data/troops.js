// 전투 무리. 대사 { battle: "무리ID" } 로 부름. (필드에서 들키면 적 목록으로 바로 만들어짐)
//  noLose: 레케 HP 가 1 밑으로 안 떨어짐 / noYuanki: 이 전투에선 유암귀 못 씀
//  tutorial / events: [{ when, text }]  when = start · turn:N(레케 N번째 차례) · prepare · kanpa · hpHalf · win
DATA.troops = {
  // 1-5 표적을 잃은 주령의 폭주 (튜토리얼 전투)
  mud_rampage: {
    enemies: ['mud_curse'], bg: 'warehouse', noLose: true,
    intro: '표적을 잃은 진흙 주령이 폭주한다!',
    tutorial: [
      { when: 'start', text: '[체술: 연격]으로 공격하세요.' },
      { when: 'turn:2', text: '[간파]로 적의 다음 공격을 읽으세요.' },
      { when: 'prepare', text: '적이 "삼키기"를 준비하면 [흘려치기]로 피하세요.' },
    ],
    events: [
      { when: 'hpHalf', text: [
        '진흙 주령이 회사원 쪽으로 혀를 뻗는다. 레케가 맨손으로 그 혀를 잡아챈다.',
        '레케의 장갑에서 연기가 오른다. 레케의 눈빛은 흔들리지 않는다.',
      ] },
    ],
  },
  // 1-3 실패 버전: 하수인 휘파람 → 하가가 뛰쳐나옴 (하가는 곧 도주)
  backdoor_fail: {
    enemies: ['haga', 'henchman'], bg: 'alley', noYuanki: true,
    intro: '하가와 하수인이 덤벼든다!',
  },
};
