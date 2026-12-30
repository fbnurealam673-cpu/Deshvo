# GitHub → VPS + Domain (Ubuntu 22.04 / 24.04)

GitHub এ push করলেই VPS নিজে update হবে। (ধরা হয়েছে: branch `main`, project এর ফাইল repo এর root এ।)

## ০. আগে
- Vercel থেকে `DATABASE_URL` কপি করে রাখুন (আগের product/order/ছবি রাখতে চাইলে)।
- Domain DNS: `A` record `@` এবং `www` → VPS IP

## ১. নতুন ফাইল GitHub এ তোলা (নিজের কম্পিউটারে, একবার)
1. Git ইনস্টল করুন: https://git-scm.com
2. `git clone https://github.com/USERNAME/REPO.git`
3. এই zip এর সব ফাইল (`.github` ফোল্ডার সহ) ওই ফোল্ডারে কপি করুন
4. `push.bat` ডাবল ক্লিক করুন (প্রথমবার GitHub login চাইবে)

এই প্রথমবার Actions লাল দেখাবে, কারণ VPS এখনো সেট হয়নি।

## ২. VPS সেটআপ (একবার)
VPS এ `ssh root@VPS_IP` করে ঢুকুন:

    apt update && apt install -y git
    ssh-keygen -t ed25519 -N "" -f /root/.ssh/id_ed25519
    cat /root/.ssh/id_ed25519.pub

যে লাইনটা দেখাবে, সেটা GitHub repo → Settings → Deploy keys → Add deploy key এ দিন। তারপর:

    git clone git@github.com:USERNAME/REPO.git /var/www/deshvo
    cd /var/www/deshvo
    bash deploy/setup.sh

## ৩. GitHub থেকে VPS এ ঢোকার অনুমতি (একবার)
VPS এ:

    ssh-keygen -t ed25519 -N "" -f /root/.ssh/github_actions
    cat /root/.ssh/github_actions.pub >> /root/.ssh/authorized_keys
    cat /root/.ssh/github_actions

GitHub repo → Settings → Secrets and variables → Actions:
- `VPS_HOST` = VPS IP
- `VPS_USER` = `root`
- `VPS_SSH_KEY` = শেষ কমান্ডে দেখানো পুরো private key (BEGIN থেকে END)

তারপর Actions → Deploy to VPS → Run workflow. সবুজ হলে কাজ শেষ।

## ৪. প্রতিদিন
ফাইল বদলান → `push.bat` ডাবল ক্লিক। ব্যস।

## খেয়াল রাখুন
- `.env` কখনো GitHub এ দেবেন না। VPS এর ফাইল সরাসরি এডিট করবেন না (পরের deploy এ মুছে যাবে; `.env` ও `uploads/` থাকবে)।
- আগে VPS এর local `uploads/` ফোল্ডারে ছবি থাকলে সেটা `/var/www/deshvo/uploads` এ কপি করুন।
- Admin → Settings এ Site URL এ পুরোনো vercel লিংক থাকলে নিজের domain দিন।
- সমস্যা হলে: `pm2 logs deshvo`
