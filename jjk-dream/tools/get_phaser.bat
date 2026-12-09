@echo off
rem 인터넷 없이도 게임이 돌아가게 Phaser 3.90.0 을 lib\phaser.min.js 로 받아 둔다. (윈도우: 이 파일을 더블클릭)
cd /d "%~dp0\.."
if not exist lib mkdir lib
powershell -Command "try { Invoke-WebRequest 'https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js' -OutFile 'lib\phaser.min.js' } catch { Invoke-WebRequest 'https://cdnjs.cloudflare.com/ajax/libs/phaser/3.90.0/phaser.min.js' -OutFile 'lib\phaser.min.js' }"
dir lib\phaser.min.js
pause
