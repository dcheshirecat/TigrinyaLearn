#!/usr/bin/env bash
# Downloads the reference sources used to check the vocabulary into $1 (default: ./.sources).
#  - US Defense Language Institute (DLI) "Online Language Survival Kit: Tigrinya" (22 modules)
#  - Three Tigrinya/English dictionaries scanned on archive.org (OCR text)
set -euo pipefail
OUT="${1:-.sources}"; mkdir -p "$OUT/dli" "$OUT/dicts"
for i in $(seq 1 22); do
  curl -sSf --max-time 30 -o "$OUT/dli/m$i.html" "https://fieldsupport.dliflc.edu/products/tigrinya/tl_bc_LSK/module$i.html"
done
python3 -I "$(dirname "$0")/parse_dli.py" "$OUT/dli"
ITEM="https://archive.org/stream/mezgebe-qalat-tigrinya-amharic-yohannes-gebre-egziabher"
fetch(){ curl -sSf --max-time 120 "$ITEM/$2" | python3 -I -c "
import re,html,sys;s=sys.stdin.read();m=re.search(r'<pre[^>]*>(.*?)</pre>',s,re.S);sys.stdout.write(html.unescape(m.group(1)) if m else '')" > "$OUT/dicts/$1.txt"; }
fetch tig-eng "Tigrigna-English-Dictionary_djvu.txt"
fetch eng-tig "English%20-Tigrigna-Dictionary_djvu.txt"
fetch concise "Concise%20English-Tigrinya%20Dictionary_djvu.txt"
echo "Sources saved in $OUT"
