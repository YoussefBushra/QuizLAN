#!/usr/bin/env bash
# Church Quiz - start on macOS/Linux. Needs Node.js 20+.
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
[ -f .next/BUILD_ID ] || npm run build
( sleep 4; (command -v open >/dev/null && open http://localhost:3000/host) || (command -v xdg-open >/dev/null && xdg-open http://localhost:3000/host) || true ) &
npm start
