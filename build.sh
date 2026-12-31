#!/bin/sh
set -eu
mkdir -p docs/vendor
python3 lessons.py
cp lessons.js study.js study.css cover.svg docs/
cp game.py chain.py content.py levels.py levels.json rooms.js ui.js style.css index.html SOURCES.md docs/
cp node_modules/pyodide/pyodide.js node_modules/pyodide/pyodide.asm.js node_modules/pyodide/pyodide.asm.wasm node_modules/pyodide/python_stdlib.zip node_modules/pyodide/pyodide-lock.json docs/vendor/
cp node_modules/peerjs/dist/peerjs.min.js node_modules/qrcode-generator/dist/qrcode.js docs/vendor/
cp node_modules/peerjs/LICENSE docs/vendor/peerjs-license.txt
cp node_modules/an-array-of-english-words/index.json docs/words.json
cp node_modules/an-array-of-english-words/license docs/vendor/words-license.txt
touch docs/.nojekyll
