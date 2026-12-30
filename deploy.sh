#!/usr/bin/env bash
# Runs on the VPS: pull latest code from GitHub, build, restart.
set -euo pipefail
cd "$(dirname "$0")"

exec 9>/tmp/deshvo-deploy.lock
flock -w 600 9 || { echo "Another deploy is still running"; exit 1; }

BRANCH="${BRANCH:-main}"
if [ "${PULLED:-}" != "1" ]; then
  git fetch origin "$BRANCH"
  git reset --hard "origin/$BRANCH"   # .env and uploads/ are not tracked, so they are kept
  PULLED=1 exec bash ./deploy.sh      # restart with the new version of this script
fi

# install packages only when package-lock.json changed
HASH="$(sha256sum package-lock.json | cut -d' ' -f1)"
if [ ! -d node_modules ] || [ "$(cat node_modules/.lock-hash 2>/dev/null || true)" != "$HASH" ]; then
  npm ci --include=dev
  echo "$HASH" > node_modules/.lock-hash
fi

npx prisma generate
npx prisma db push --skip-generate   # stops with an error instead of deleting data

rm -rf .next-new .next-old
NEXT_DIST_DIR=.next-new npx next build   # if this fails, the old site keeps running
[ -d .next ] && mv .next .next-old
mv .next-new .next

pm2 startOrReload ecosystem.config.js --update-env
pm2 save
rm -rf .next-old
echo "Deploy done"
