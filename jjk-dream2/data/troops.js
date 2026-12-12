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

// ───────────── 스테이지 2·3 ─────────────
//  protect: { name, hp, def } 지켜야 할 사람 (HP 0 → 실패) / enemies 에 { enemy, cycle } 로 행동 순서 어긋나게
Object.assign(DATA.troops, {
  // 2-3·2-6 병동의 악몽 주령 (필드에서 들키면 근처 주령으로 자동 구성. 이건 대사용)
  ward_nightmares: {
    enemies: ['nightmare_s', 'nightmare_s'], bg: 'hospital',
    intro: '병동의 악몽 주령들이 몰려든다!',
    tutorial: [{ when: 'start', text: '악몽 주령의 "자장가"는 [졸음]을 겁니다. [간파]로 미리 보고 [흘려치기]로 피하세요.' }],
  },
  // 2-6 복도가 막혔을 때 (강제 전투)
  ward_block: {
    enemies: ['nightmare_s', 'nightmare_s', 'nightmare_s'], bg: 'hospital',
    intro: '환자들 사이로 부풀어 오른 악몽 주령들이 길을 막는다!',
  },
  // 3-1 마당 주령 무리
  yard_pack: {
    enemies: ['nightmare_yard', 'nightmare_dog', 'nightmare_child'], bg: 'yard',
    intro: '서로의 눈을 나눠 쓰는 악몽 주령들이 한꺼번에 덮쳐 온다!',
  },
  // 3-4 몽식귀 (1장 보스). 노인 위에서 내려오지 않음
  mushokki_boss: {
    enemies: [{ enemy: 'mushokki' }, { enemy: 'mushokki_clone', cycle: 0 }, { enemy: 'mushokki_clone', cycle: 1 }, { enemy: 'mushokki_clone', cycle: 2 }],
    bg: 'bedroom', bgm: 'battle',
    protect: { name: '오다기리 겐사이', hp: 150, def: 0 },
    intro: '몽식귀가 천장에서 수십 개의 얼굴로 레케를 내려다본다!',
    tutorial: [
      { when: 'start', text: '"악몽 토해 내기"는 잠든 노인에게도 닿습니다. 그 턴엔 [흘려치기]로 레케가 막아서세요. (오른쪽 아래가 노인 HP)' },
      { when: 'prepare', text: '몽식귀가 "되새김"을 준비합니다. 이 차례에 큰 피해를 주면 끊을 수 있습니다.' },
    ],
  },
});
