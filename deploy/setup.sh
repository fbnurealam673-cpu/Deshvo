#!/usr/bin/env bash
# Run ONCE on a fresh Ubuntu VPS, as root, from inside the cloned project:  bash deploy/setup.sh
set -euo pipefail
cd "$(dirname "$0")/.."
[ "$(id -u)" = "0" ] || { echo "Run as root"; exit 1; }

read -rp "Domain (example: deshvo.com, without www): " DOMAIN
read -rp "Email for SSL certificate: " SSL_EMAIL
[[ "$DOMAIN" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || { echo "Wrong domain"; exit 1; }

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y nginx certbot python3-certbot-nginx curl git openssl ca-certificates
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
command -v pm2 >/dev/null || npm i -g pm2

if ! pm2 describe deshvo >/dev/null 2>&1 && ss -ltn | grep -q ':3000 '; then
  echo "Port 3000 is already used by another app. Stop here and ask for help."; exit 1
fi

# small VPS: add 2GB swap so the build does not run out of memory
if [ "$(free -m | awk '/Mem:/{print $2}')" -lt 3500 ] && [ -z "$(swapon --noheadings)" ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

NEW_DB=0
if [ ! -f .env ]; then
  echo
  echo "To KEEP the products/orders/images of your Vercel site, paste the same DATABASE_URL from Vercel."
  echo "To start with a NEW EMPTY database on this VPS, just press Enter."
  read -rp "DATABASE_URL: " DB_URL
  DB_URL="$(printf %s "$DB_URL" | tr -d "\"'[:space:]")"
  if [ -z "$DB_URL" ]; then
    apt-get install -y mysql-server
    DB_PASS="$(openssl rand -hex 16)"
    mysql <<SQL
CREATE DATABASE IF NOT EXISTS deshvo CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS 'deshvo'@'localhost' IDENTIFIED BY '$DB_PASS';
ALTER USER 'deshvo'@'localhost' IDENTIFIED BY '$DB_PASS';
GRANT ALL ON deshvo.* TO 'deshvo'@'localhost';
SQL
    DB_URL="mysql://deshvo:$DB_PASS@localhost:3306/deshvo"
    NEW_DB=1
  fi
  umask 077
  {
    printf "DATABASE_URL='%s'\n" "$DB_URL"
    printf 'JWT_SECRET="%s"\n' "$(openssl rand -hex 32)"
    printf 'UPLOAD_DIR="./uploads"\n'
    printf 'COOKIE_SECURE="false"\n'
    printf 'NEXT_PUBLIC_SITE_URL="https://%s"\n' "$DOMAIN"
    if [ "$NEW_DB" = 1 ]; then
      printf 'ADMIN_EMAIL="admin@%s"\n' "$DOMAIN"
      printf 'ADMIN_PASSWORD="%s"\n' "$(openssl rand -hex 8)"
    fi
  } > .env
  umask 022
fi

PULLED=1 bash ./deploy.sh

if [ "$NEW_DB" = 1 ]; then
  SEED_DEMO=false node --env-file=.env prisma/seed.js
  node --env-file=.env prisma/categories.js
fi

pm2 startup systemd -u root --hp /root
pm2 save

CONF=/etc/nginx/sites-available/deshvo
[ -f "$CONF" ] || sed "s/yourdomain.com/$DOMAIN/g" deploy/nginx.conf > "$CONF"
ln -sf "$CONF" /etc/nginx/sites-enabled/deshvo
nginx -t && systemctl reload nginx

if certbot --nginx --non-interactive --agree-tos --redirect -m "$SSL_EMAIL" -d "$DOMAIN" -d "www.$DOMAIN"; then
  sed -i 's/^COOKIE_SECURE=.*/COOKIE_SECURE="true"/' .env
  pm2 restart deshvo --update-env
else
  echo "SSL failed. Check that the domain DNS points to this VPS, then run this script again."
fi

echo "Done: https://$DOMAIN"
if [ "$NEW_DB" = 1 ]; then
  echo "Admin login (save it now, then change the password):"
  grep '^ADMIN_' .env
fi
