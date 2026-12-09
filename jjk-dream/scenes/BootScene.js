// 시작: 그림 파일을 모두 불러온다.
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    Loader.bootDone();
    const W = 816, H = 624;
    const bar = this.add.graphics();
    const label = this.add.text(W / 2, H / 2 - 30, '이야기를 불러오는 중…', { fontFamily: DATA.config.font, fontSize: '20px', color: '#ffd2e6' }).setOrigin(0.5);
    this.load.on('progress', v => {
      bar.clear(); bar.fillStyle(0x6b2c52); bar.fillRect(W / 2 - 200, H / 2, 400 * v, 10);
      bar.lineStyle(1, 0xd65a8c); bar.strokeRect(W / 2 - 200, H / 2, 400, 10);
    });
    this.load.on('loaderror', file => Loader.report(`그림 파일 <b>${file.src}</b> 을(를) 불러오지 못했습니다. 파일 이름을 확인하세요.`));

    // 걷기 도트
    for (const [key, sp] of Object.entries(DATA.sprites || {})) {
      if (sp.from || !sp.file) continue;   // 다른 도트로 만드는 그림 (create 에서) / 적 도트 (아래)
      const f = sp.frame || 32;
      this.load.spritesheet('chr_' + key, `assets/characters/${sp.file}.png`, { frameWidth: f, frameHeight: f });
    }
    // 초상화
    const faces = new Set(Object.values(DATA.speakers || {}).map(s => s.portrait).filter(Boolean));
    for (const sc of Object.values(DATA.script)) for (const l of sc || []) if (l && l.portrait) faces.add(l.portrait);
    faces.forEach(p => this.load.image('face_' + p, `assets/faces/${p}.png`));
    const skin = DATA.config.window.skin;
    if (skin && skin.file) this.load.image('ui_window', skin.file);   // 창 무늬 (systems/Widgets.js 의 WinSkin)
    // 타일 시트
    for (const [k, s] of Object.entries(DATA.sheets || {})) this.load.image('sheet_' + k, s.file);
    // 적의 맵 도트 (심볼 인카운터용, 32×32 칸 3×4) → 도트 키 ef_<그림이름>
    const fields = new Set(Object.values(DATA.enemies || {}).map(e => e.field).filter(Boolean));
    fields.forEach(f => {
      if (!DATA.sprites['ef_' + f]) DATA.sprites['ef_' + f] = { file: null, frame: 32 };
      this.load.spritesheet('chr_ef_' + f, `assets/enemies/field/${f}.png`, { frameWidth: 32, frameHeight: 32 });
    });
    // 전투 이펙트·전투 일러스트는 여기서 부르지 않고 전투가 시작될 때 필요한 것만 (BattleScene.preload)
  }

  // sprites.js 에서 from 이 있는 도트: 원래 그림을 한 가지 색으로 칠한 실루엣
  makeSilhouettes() {
    for (const [key, sp] of Object.entries(DATA.sprites || {})) {
      if (!sp.from || !this.textures.exists('chr_' + sp.from)) continue;
      const src = this.textures.get('chr_' + sp.from).getSourceImage();
      const cv = document.createElement('canvas');
      cv.width = src.width; cv.height = src.height;
      const ctx = cv.getContext('2d');
      ctx.drawImage(src, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = sp.color || '#000000';
      ctx.fillRect(0, 0, cv.width, cv.height);
      const f = (DATA.sprites[sp.from].frame) || 32;
      sp.frame = f;
      this.textures.addSpriteSheet('chr_' + key, cv, { frameWidth: f, frameHeight: f });
      this.textures.get('chr_' + key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }

  create() {
    // 도트 그림은 키워도 또렷하게
    const N = Phaser.Textures.FilterMode.NEAREST;
    this.textures.getTextureKeys().forEach(k => {
      if (k.startsWith('chr_') || k.startsWith('sheet_')) this.textures.get(k).setFilter(N);
    });
    this.makeSilhouettes();
    this.scene.launch('UI');
    const go = () => {
      if (!UI.ready) { this.time.delayedCall(16, go); return; }
      // 디버그: 새로고침 전 상태가 있으면 그 자리에서 이어서
      if (DATA.config.debug && DATA.config.debugResume && Save.takeReloadStash()) {
        this.scene.start('Field');
      } else {
        this.scene.start('Title');
      }
    };
    go();
  }
}
