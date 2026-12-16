# VPS + Domain (Ubuntu)
1. Domain DNS: A record `@` ও `www` → VPS IP
2. `apt update && apt install -y nginx mysql-server certbot python3-certbot-nginx unzip`, Node 20 ইনস্টল করুন, `npm i -g pm2`
3. MySQL:
   `CREATE DATABASE deshvo CHARACTER SET utf8mb4; CREATE USER 'deshvo'@'localhost' IDENTIFIED BY 'STRONG_PASS'; GRANT ALL ON deshvo.* TO 'deshvo'@'localhost';`
4. প্রজেক্ট `/var/www/deshvo` এ রাখুন, `cp .env.example .env` → DATABASE_URL, JWT_SECRET (`openssl rand -hex 32`), ADMIN_EMAIL, ADMIN_PASSWORD
5. `npm ci && npx prisma db push && SEED_DEMO=false npm run seed && npm run categories && npm run build`
   (পুরোনো database থাকলে আগে backup নিন; seed শুধু প্রথমবার)
6. `pm2 start ecosystem.config.js && pm2 save && pm2 startup`
7. `cp deploy/nginx.conf /etc/nginx/sites-available/deshvo` (yourdomain.com বদলান), তারপর
   `ln -s /etc/nginx/sites-available/deshvo /etc/nginx/sites-enabled/ && nginx -t && systemctl reload nginx`
8. SSL: `certbot --nginx -d yourdomain.com -d www.yourdomain.com`, তারপর `.env` এ `COOKIE_SECURE="true"` ও `pm2 restart deshvo`
