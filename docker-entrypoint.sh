#!/bin/sh
set -e
: "${DATABASE_URL:?DATABASE_URL is required}"
: "${JWT_SECRET:?JWT_SECRET is required}"

# Creates or updates tables. Refuses changes that would lose data.
node_modules/.bin/prisma db push --skip-generate

# Seed only a fresh database, so deleted categories do not come back on restart
admins=$(node -e "const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.admin.count().then(n=>console.log(n)).finally(()=>p.\$disconnect())")
if [ "$admins" = "0" ]; then
  : "${ADMIN_PASSWORD:?ADMIN_PASSWORD is required on first start}"
  SEED_DEMO="${SEED_DEMO:-false}" node prisma/seed.js
  node prisma/categories.js
fi

exec node_modules/.bin/next start -p 3000
