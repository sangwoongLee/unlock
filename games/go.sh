#!/bin/bash
# 새 게임을 만들고 확인해요: ./go.sh <게임> [그림을 둘 폴더]
g=$1; W=${2:-/tmp}; python3 split.py $g && python3 build.py $g && node test/check.js $g 5000 | tail -4
timeout 90 node test/play.js $g desk & timeout 90 node test/play.js $g mob & node test/sheet.js $g art $W/$g-a.png 9 & wait
