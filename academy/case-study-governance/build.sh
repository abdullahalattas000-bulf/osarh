#!/usr/bin/env bash
# Rebuild the case-study web object from the original V02 files + the edits in src/.
# Usage: ./build.sh <folder containing the original index.html, app.js, styles.css>
set -euo pipefail
ORIG="$1"
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="$(mktemp -d)"
cp "$ORIG/index.html" "$ORIG/app.js" "$ORIG/styles.css" "$WORK/"
python3 -I "$HERE/src/restyle.py" "$WORK"
cp "$WORK/index.html" "$WORK/app.js" "$HERE/webobject/"
cd "$HERE"
python3 -I src/apply.py
python3 -I src/patch-ux.py
python3 -I src/fidelity-post.py
python3 -I ../shared/intro.py webobject/index.html case
