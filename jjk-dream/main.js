// 게임 시작: Phaser 설정
function startGame() {
  if (!window.Phaser || !DATA.config) Loader.bootDone();
  if (!window.Phaser) { Loader.report('<b>Phaser</b> 를 불러오지 못했습니다. 인터넷 연결 또는 lib/phaser.min.js 를 확인하세요.'); return; }
  if (!DATA.config) { Loader.report('<b>data/config/game_config.js</b> 를 읽지 못해 시작할 수 없습니다.'); return; }
  Flags.loadPersist();

  window.game = new Phaser.Game({
    // file:// 로 열어도 그림이 보이도록 캔버스 렌더러 + 이미지 태그 로딩
    type: Phaser.CANVAS,
    parent: 'game',
    width: 816,
    height: 624,
    backgroundColor: '#000000',
    // 도트(캐릭터·타일)는 BootScene 에서 따로 또렷하게, 일러스트·초상화는 부드럽게
    antialias: true,
    roundPixels: true,
    loader: { imageLoadType: 'HTMLImageElement' },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { keyboard: { capture: [32, 37, 38, 39, 40, 9] } },
    scene: [BootScene, TitleScene, PrologueScene, OCSelectScene, FieldScene, BattleScene, UIScene],
  });
}
