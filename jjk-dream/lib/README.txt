lib/phaser.min.js — 게임 엔진 Phaser 3.90.0 (인터넷이 없을 때 쓰는 예비본)

index.html 은 인터넷 CDN(jsdelivr → cdnjs)에서 먼저 Phaser 를 받고,
둘 다 안 되면 이 폴더의 phaser.min.js 를 씁니다.

이 파일이 없으면(압축본·아티팩트 등에서 빠졌을 때):
  · 윈도우: tools/get_phaser.bat 더블클릭
  · 맥/리눅스: 게임 폴더에서  sh tools/get_phaser.sh
  · 또는 직접 https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js 를 받아
    이 폴더에 phaser.min.js 라는 이름으로 저장
