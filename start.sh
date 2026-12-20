#!/bin/sh
# Start the IPL dashboard at http://localhost:3005
# Installs packages on the first run, then starts the dev server.
set -e

cd "$(dirname "$0")/frontend/my-ipl-dashboard"

if command -v yarn >/dev/null 2>&1; then
    YARN="yarn"
else
    YARN="npx --yes yarn@1"
fi

if [ ! -d node_modules ]; then
    $YARN install
fi

exec $YARN start
