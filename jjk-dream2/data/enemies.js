// 적: 필드(잠입)와 전투 능력치를 한곳에.
//  필드: human(사람이면 체술 가능) / vision { range, angle } / sprite(걷는 그림) / eye(벽의 눈알, 도형으로 그림)
//        target(표적) / wall(움직이지 않음) / alertsTarget(이 적이 발각하면 표적이 도망)
//  전투: battle { hp, atk, def, agi, img, scale, actions: [{ id, name, power, prepare, escape, text, w }], pattern }
DATA.enemies = {
  eye_curse: {
    name: '눈알 주령', human: false, eye: true, wall: true,
    vision: { range: 4, angle: 50 },
    battle: {
      hp: 60, atk: 14, def: 4, agi: 20, img: 'bt_eye', scale: 0.55, y: 230,
      actions: [{ id: 'stare', name: '응시', power: 0.8, text: '{name}이(가) 레케를 노려본다! 머리가 지끈거린다.' },
                { id: 'bite', name: '물기', power: 1.1 }],
    },
  },
  henchman: {
    name: '하수인', human: true, sprite: 'npc_c:2',
    vision: { range: 3, angle: 70 },
    battle: {
      hp: 120, atk: 22, def: 8, agi: 26, scale: 4,
      actions: [{ id: 'punch', name: '주먹질', power: 1.0, w: 3 }, { id: 'knife', name: '접이식 칼', power: 1.4, w: 1, text: '{name}이(가) 칼을 휘두른다!' }],
    },
  },
  haga: {
    name: '하가 류지', title: '주저사', human: true, target: true, noTakedown: true, sprite: 'npc_a:0',
    vision: { range: 5, angle: 60 },
    battle: {
      hp: 200, atk: 26, def: 10, agi: 40, scale: 4,
      actions: [{ id: 'flee', name: '도주', escape: true, text: '하가가 비명을 지르며 창고 뒷문으로 달아났다!' }],
    },
  },
  mud_curse: {
    name: '굶주린 진흙 주령', human: false,
    battle: {
      hp: 230, atk: 30, def: 10, agi: 24, img: 'mud_battle', scale: 0.62, y: 250,
      actions: [
        { id: 'tongue', name: '혀 휘두르기', power: 0.8, text: '{name}의 혀가 채찍처럼 휘어진다!' },
        { id: 'splash', name: '진흙 튀기기', power: 0.6, text: '{name}이(가) 진흙을 흩뿌린다!' },
        { id: 'swallow', name: '삼키기', power: 2.4, prepare: '{name}이(가) 몸을 크게 부풀린다… 무언가를 삼키려 한다! (삼키기 준비)', text: '{name}이(가) 레케를 통째로 삼키려 덮쳐 온다!' },
      ],
      pattern: ['tongue', 'splash', 'swallow', 'tongue', 'swallow'],
    },
  },
};
