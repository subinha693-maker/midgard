// 게임 시작: Phaser 설정
function startGame() {
  if (!window.Phaser || !DATA.config) Loader.bootDone();
  if (!window.Phaser) { Loader.report('<b>Phaser</b> 를 불러오지 못했습니다. 인터넷 연결 또는 lib/phaser.min.js 를 확인하세요.'); return; }
  if (!DATA.config) { Loader.report('<b>data/config/game_config.js</b> 를 읽지 못해 시작할 수 없습니다.'); return; }
  Loader.resolveMaps();
  Flags.loadPersist();
  // 계정 저장(아티팩트에서 열었을 때)을 읽어 오면 기록을 다시 읽음 — 게임 중이면 건드리지 않음
  Store.onSync(() => { if (!Game.state) Flags.loadPersist(); });
  Store.init(Save.keys());
  // 핸드폰·태블릿: 화면 효과를 조금 줄여 가볍게 (별 수, 시야 검사 간격)
  DATA.config.mobile = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);

  window.game = new Phaser.Game({
    // file:// 로 열면 캔버스 렌더러(WebGL 은 로컬 그림을 못 씀), http(s) 로 열면 WebGL 자동 선택
    type: location.protocol === 'file:' ? Phaser.CANVAS : Phaser.AUTO,
    parent: 'game',
    width: 816,
    height: 624,
    backgroundColor: '#000000',
    // 도트(캐릭터·타일)는 BootScene 에서 따로 또렷하게, 일러스트·초상화는 부드럽게
    antialias: true,
    roundPixels: true,
    loader: { imageLoadType: 'HTMLImageElement' },
    fps: { target: 60, smoothStep: true },
    disableContextMenu: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { keyboard: { capture: [32, 37, 38, 39, 40, 9] } },
    scene: [BootScene, TitleScene, PrologueScene, OCSelectScene, FieldScene, BattleScene, UIScene],
  });
}
