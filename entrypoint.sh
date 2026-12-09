#!/bin/sh
set -e

if [ "${DATABASE_URL}" = "file:/tmp/hex.db" ] && [ ! -f /tmp/hex.db ]; then
  cp /app/prisma/base.db /tmp/hex.db
fi

exec node server.js
