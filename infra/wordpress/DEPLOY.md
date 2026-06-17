# Deploying WordPress for blog.makloulh.cloud

This sets up WordPress + MySQL in Docker, alongside your existing n8n
container, fronted by the nginx already installed on the host. Run these
steps yourself over SSH on the VPS (31.97.197.221) — I don't have SSH access
to your server.

## 0. DNS

Add an A record at your DNS provider:

```
blog.makloulh.cloud  →  A  →  31.97.197.221
```

Wait for it to propagate (`dig blog.makloulh.cloud` or
`nslookup blog.makloulh.cloud` should return `31.97.197.221`) before running
certbot in step 4.

## 1. Copy these files to the VPS

From your local machine (or wherever you cloned this repo):

```bash
scp -r infra/wordpress user@31.97.197.221:~/apps/wordpress
```

Or `git clone` the repo on the VPS and `cd` into `infra/wordpress`.

## 2. Configure secrets

On the VPS:

```bash
cd ~/apps/wordpress
cp .env.example .env
# Generate strong passwords:
openssl rand -base64 24   # use for WORDPRESS_DB_PASSWORD
openssl rand -base64 24   # use for MYSQL_ROOT_PASSWORD
nano .env                 # paste the generated values in
```

## 3. Start WordPress

```bash
docker compose up -d
docker compose ps          # both wordpress and db should be "running"/"healthy"
curl -I http://127.0.0.1:8081   # should return HTTP/1.1 302 (redirect to wp-admin/install.php)
```

## 4. Wire up nginx + HTTPS

```bash
sudo cp blog.makloulh.cloud.conf /etc/nginx/sites-available/blog.makloulh.cloud
sudo ln -s /etc/nginx/sites-available/blog.makloulh.cloud /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Only once DNS has propagated (see step 0):
sudo certbot --nginx -d blog.makloulh.cloud
```

Certbot will rewrite the nginx config to add the SSL server block and a
redirect from port 80 to 443.

## 5. Finish the WordPress install wizard

Visit `https://blog.makloulh.cloud` in a browser. WordPress will prompt for:
- Site title
- Admin username/password (pick something other than `admin`)
- Admin email

## 6. Create an Application Password for n8n

In WP Admin → Users → your profile → Application Passwords → generate one
named e.g. `n8n`. Copy it immediately (shown once).

## 7. Create categories used by the workflows

In WP Admin → Posts → Categories, create: `Football`, `Standings`,
`Results` (matching the categories the n8n workflows assign).

## 8. Add the WordPress credential in n8n

In n8n → Credentials → New → WordPress API:
- Site URL: `https://blog.makloulh.cloud`
- Username: the admin username from step 5
- Password: the Application Password from step 6 (not your login password)

Then attach this credential to the "WordPress - Create Draft" node in each
imported workflow (`n8n/workflows/*.json`).

## 9. Smoke test

Run the `trending-editorial` workflow manually once in n8n and confirm a
draft post appears in WP Admin → Posts.
