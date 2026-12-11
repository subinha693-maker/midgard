// 게임 시작: Phaser 설정과 화면 전체에서 쓰는 도우미
const SCREEN_W = 640, SCREEN_H = 480, TILE = 32;
const FONT = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", "Nanum Gothic", sans-serif';
const SERIF = '"Noto Serif KR", "Noto Serif CJK JP", "Yu Mincho", "Hiragino Mincho ProN", serif';

// 글자 만들기 (선명하게 2배 해상도)
function txt(scene, x, y, s, size = 16, color = '#f3e9e9', extra = {}) {
  return scene.add.text(x, y, s, Object.assign({ fontFamily: FONT, fontSize: size + 'px', color, resolution: 2 }, extra));
}
function hexColor(s) { return parseInt(String(s).replace('#', ''), 16); }
// 창 하나 그리기 (검붉은 바탕 + 붉은 테두리)
function drawWindow(g, x, y, w, h, alpha = 0.88) {
  g.fillStyle(0x0c0507, alpha).fillRoundedRect(x, y, w, h, 6);
  g.lineStyle(2, 0x8e2230, 1).strokeRoundedRect(x + 1, y + 1, w - 2, h - 2, 6);
  g.lineStyle(1, 0x3a1218, 1).strokeRoundedRect(x + 5, y + 5, w - 10, h - 10, 4);
}

function startGame() {
  Loader.bootDone();
  if (!window.Phaser) { Loader.report('<b>Phaser</b> 를 불러오지 못했습니다. lib/phaser.min.js 를 확인하세요.'); return; }
  if (!DATA.config) { Loader.report('<b>data/config.js</b> 를 읽지 못해 시작할 수 없습니다.'); return; }
  Store.init(Save.keys());
  Flags.loadPersist();
  Store.onSync(() => { if (!Game.state) Flags.loadPersist(); Settings.cur = null; Audio.applyVolume(); });
  TouchPad.showDebug(!!DATA.config.debug);

  window.game = new Phaser.Game({
    // file:// 로 열면 캔버스 렌더러(WebGL 은 로컬 그림을 못 씀), http(s) 로 열면 자동 선택
    type: location.protocol === 'file:' ? Phaser.CANVAS : Phaser.AUTO,
    parent: 'game',
    width: SCREEN_W, height: SCREEN_H,
    backgroundColor: '#000000',
    pixelArt: true,
    roundPixels: true,
    loader: { imageLoadType: 'HTMLImageElement' },
    fps: { target: 60, smoothStep: true },
    disableContextMenu: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { keyboard: false, activePointers: 2 },
    // UIScene 은 맨 마지막: 모든 화면 위에 그려지고, 창이 열려 있으면 입력을 먼저 받는다
    scene: [BootScene, TitleScene, StoryScene, StageScene, BattleScene, ResultScene, PauseScene, UIScene],
  });
  window.addEventListener('resize', () => setTimeout(() => FX.fit(), 100));
}
