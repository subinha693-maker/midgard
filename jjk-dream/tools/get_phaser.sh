#!/bin/sh
# 인터넷 없이도 게임이 돌아가게 Phaser 3.90.0 을 lib/phaser.min.js 로 받아 둔다.
# 사용: 게임 폴더에서  sh tools/get_phaser.sh
cd "$(dirname "$0")/.." || exit 1
mkdir -p lib
URL1="https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js"
URL2="https://cdnjs.cloudflare.com/ajax/libs/phaser/3.90.0/phaser.min.js"
if command -v curl >/dev/null 2>&1; then
  curl -fL -o lib/phaser.min.js "$URL1" || curl -fL -o lib/phaser.min.js "$URL2"
else
  wget -O lib/phaser.min.js "$URL1" || wget -O lib/phaser.min.js "$URL2"
fi
ls -l lib/phaser.min.js
