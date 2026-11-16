# Deploy on a Raspberry Pi 5

How to run Kaleido in production on a Raspberry Pi 5 under Ubuntu 24.04, with everything on the Pi:
the app, a self-hosted Supabase and HTTPS. It uses `docker-compose.yml` and works the same on any arm64 or x86-64 Linux server.

The production instance runs on `kaleido.arakeri.net` (app) and `api.kaleido.arakeri.net` (Supabase API). To deploy elsewhere, replace these domains with yours.

## 1. Architecture

```
Internet ──► router (ports 80, 443) ──► Raspberry Pi: Caddy (HTTPS, Let's Encrypt)
                                          ├─ kaleido.arakeri.net      → app:3000    (Next.js)
                                          └─ api.kaleido.arakeri.net  → api-gw:8000 (/auth/v1 and /rest/v1 only)
                                                                          ├─ auth  (GoTrue)
                                                                          ├─ rest  (PostgREST)
                                                                          └─ db    (Postgres)
Studio: not public, http://127.0.0.1:8000 on the Pi, through an SSH tunnel
```

| Service | Role |
| ------- | ---- |
| `caddy` | the only public entry (80, 443): gets and renews the HTTPS certificates, forwards to the app and to the API |
| `app` | the Next.js app (image built from the `Dockerfile` on the Pi) |
| `api-gw` | Supabase API gateway (Envoy), also serves Studio |
| `auth`, `rest`, `db`, `meta`, `studio` | self-hosted Supabase |
| `migrate` | one-shot: applies `supabase/migrations` on each start, and `supabase/seed.sql` on the first one |

Two points of the setup:

- The browser and the session code (`lib/supabase/client.ts`, `server.ts`, `proxy.ts`) read `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, which Next.js **builds into the app**. `docker-compose.yml` passes `SUPABASE_PUBLIC_URL` and `ANON_KEY` as build arguments, so **the image must be rebuilt (`--build`) whenever one of them changes**.
- The app server calls the public API URL too. `extra_hosts` points `API_DOMAIN` to the Pi itself, because most home routers do not send a request to their own public IP back inside (no "hairpin NAT").

## 2. Requirements

- Raspberry Pi 5, **4 GB of RAM minimum** (8 GB recommended: the image is built on the Pi).
- Storage: an **SSD** (USB 3 or NVMe HAT) is strongly recommended: Postgres writes constantly and wears out SD cards.
- **Ubuntu Server 24.04 LTS (64-bit)**, flashed with Raspberry Pi Imager with SSH enabled.
- A **domain** whose DNS you can edit.
- A **public IPv4** address (not behind CGNAT) and access to the router to forward ports 80 and 443.
- A GitHub account and a Discord application for OAuth (optional: email sign-in works without them).

## 3. Prepare the Pi

```bash
sudo apt update && sudo apt full-upgrade -y
sudo timedatectl set-timezone Europe/Paris

# 2 GB of swap: the Next.js build needs memory on a 4 GB Pi
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

On the router, give the Pi a **fixed local IP** (DHCP reservation).

### Docker Engine

From the official Docker repository (the `docker.io` package of Ubuntu is older and has no Compose v2):

```bash
sudo apt install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker containerd   # start Docker now and at boot
sudo usermod -aG docker $USER   # then log out and back in
docker run --rm hello-world     # check, without sudo
```

### Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp   # HTTP/3
sudo ufw enable
```

Ports published by Docker bypass `ufw`: that is why `docker-compose.yml` binds the app (3000) and the API gateway / Studio (8000) to `127.0.0.1` only.

## 4. DNS and router

1. At your DNS provider, create two **A** records to the public IP of your connection (`curl -4 ifconfig.me`):
   - `kaleido.arakeri.net`
   - `api.kaleido.arakeri.net`

   If your public IP changes, use a dynamic DNS service.
2. On the router, forward **TCP 80, TCP 443 and UDP 443** to the local IP of the Pi.
3. Check from the Pi: `getent hosts kaleido.arakeri.net api.kaleido.arakeri.net` must show your public IP.

Do this **before** the first start: Caddy needs both to get the certificates.

### Local network only (no port forwarding)

To reach the site only from your home network, point both A records to the **local IP of the Pi** (e.g. `172.16.0.2`) and forward nothing on the router.
Let's Encrypt cannot reach the Pi then, so Caddy proves that you own the domain with a TXT record written through the **OVH API** (DNS-01 challenge): the certificates are real ones, trusted by every device.
This uses `docker-compose.local.yml`, which builds Caddy with the OVH plugin (`docker/caddy/Dockerfile`) and loads `docker/caddy/Caddyfile.local`.

1. Create OVH API keys on <https://eu.api.ovh.com/createToken/>, limited to your DNS zone, validity "Unlimited", with these rights:

   ```
   GET    /domain/zone/arakeri.net/*
   POST   /domain/zone/arakeri.net/*
   PUT    /domain/zone/arakeri.net/*
   DELETE /domain/zone/arakeri.net/*
   ```

2. In `.env` (see section 5), uncomment and fill in:

   ```bash
   COMPOSE_FILE=docker-compose.yml:docker-compose.local.yml
   OVH_ENDPOINT=ovh-eu
   OVH_APPLICATION_KEY=...
   OVH_APPLICATION_SECRET=...
   OVH_CONSUMER_KEY=...
   ```

   With `COMPOSE_FILE`, every `docker compose` command of this guide uses both files: nothing else changes.
3. Skip the router step. In section 7, the checks only work from a device on your network.

This DNS challenge also works when the domains point to your public IP but ports 80 / 443 are taken on the router (see below).

### Another HTTPS port

When port 443 of your public IP is already used (for example by the router's own interface), serve the site on another port, e.g. `56552`:

1. On the router, forward **TCP and UDP 56552 to port 443** of the Pi.
2. In `.env`, set `HTTPS_PORT=56552` and add `:56552` to the 4 URLs:

   ```bash
   HTTPS_PORT=56552
   SUPABASE_PUBLIC_URL=https://api.kaleido.arakeri.net:56552
   API_EXTERNAL_URL=https://api.kaleido.arakeri.net:56552/auth/v1
   SITE_URL=https://kaleido.arakeri.net:56552
   ADDITIONAL_REDIRECT_URLS=https://kaleido.arakeri.net:56552/auth/callback
   ```

3. The OAuth callback becomes `https://api.kaleido.arakeri.net:56552/auth/v1/callback` (GitHub OAuth App and Discord redirect).
4. Port 80 is not reachable, so the HTTP challenge of Let's Encrypt fails: use the DNS challenge of the previous section.
5. Rebuild, since `SUPABASE_PUBLIC_URL` is built into the app: `docker compose up -d --build`.

Caddy then listens on port 443 of the Pi (for the router) **and** on `HTTPS_PORT`: the app server calls the API at the URL the browser uses (`:56552`), and `extra_hosts` sends that call to the Pi itself, on that port.

## 5. Get the code and configure

The repository is private: authenticate on the Pi first, e.g. with `sudo apt install -y gh && gh auth login` (or a read-only deploy key).

```bash
git clone https://github.com/arakeri10/ece-webtech-107.git kaleido
cd kaleido
git checkout deploy   # or main once the deployment changes are merged

cp .env.example .env
sh docker/supabase/generate-keys.sh --update-env   # new secrets and API keys in .env
chmod 600 .env
```

Then edit `.env` (`nano .env`):

| Variable | Value |
| -------- | ----- |
| `APP_DOMAIN` | `kaleido.arakeri.net` |
| `API_DOMAIN` | `api.kaleido.arakeri.net` |
| `SUPABASE_PUBLIC_URL` | `https://api.kaleido.arakeri.net` (no path, no trailing `/`) |
| `API_EXTERNAL_URL` | `https://api.kaleido.arakeri.net/auth/v1` |
| `SITE_URL` | `https://kaleido.arakeri.net` |
| `ADDITIONAL_REDIRECT_URLS` | `https://kaleido.arakeri.net/auth/callback` |

`generate-keys.sh` has already replaced the secrets, the API keys and the Studio password (`DASHBOARD_PASSWORD`).

Never commit `.env`: it holds the database password and the `SERVICE_ROLE_KEY`, which bypasses RLS.

### OAuth (GitHub and Discord)

Both providers send the user back to **Supabase**, so the callback URL is the API one: `https://api.kaleido.arakeri.net/auth/v1/callback`.

- **GitHub**: an OAuth App accepts several redirect URIs (up to 10), so you can reuse the one of another environment:
  in GitHub › Settings › Developer settings › OAuth Apps › your app › **Add redirect URI**, add `https://api.kaleido.arakeri.net/auth/v1/callback`
  (or create a new OAuth App with this callback).
- **Discord**: in your application (Developer Portal › OAuth2 › Redirects), **add** the redirect `https://api.kaleido.arakeri.net/auth/v1/callback`.

Then in `.env`:

```bash
GITHUB_ENABLED=true
GITHUB_CLIENT_ID=...
GITHUB_SECRET=...
DISCORD_ENABLED=true
DISCORD_CLIENT_ID=...
DISCORD_SECRET=...
```

## 6. Start

```bash
docker compose up -d --build   # the first build takes several minutes on the Pi
docker compose ps              # every service "running" (healthy), migrate "exited (0)"
docker compose logs migrate    # "Applying migration ..." then "Seeding data from seed.sql"
docker compose logs -f caddy   # wait for "certificate obtained successfully" for both domains
```

The stack restarts by itself after a reboot (`restart: unless-stopped`, and Docker starts at boot).

## 7. Check

```bash
curl -sI https://kaleido.arakeri.net | head -1                      # HTTP/2 200
curl -so /dev/null -w '%{http_code} %{redirect_url}\n' https://kaleido.arakeri.net/dashboard
                                                                     # 307 .../login
curl -so /dev/null -w '%{http_code}\n' https://api.kaleido.arakeri.net/   # 404: Studio is not public
```

Then in a browser, on `https://kaleido.arakeri.net/login`:

1. create an account with an email: you land on `/dashboard`;
2. sign in with GitHub, then with Discord;
3. like a portfolio and create one.

## 8. Studio (database admin)

Studio is only reachable from the Pi. From your computer:

```bash
ssh -L 8000:127.0.0.1:8000 <user>@<pi-local-ip>
```

then open `http://localhost:8000` and sign in with `DASHBOARD_USERNAME` / `DASHBOARD_PASSWORD`.

## 9. Operations

| Task | Command |
| ---- | ------- |
| Update the app | `git pull && docker compose up -d --build` (new migrations are applied by `migrate`) |
| Logs | `docker compose logs -f app` (or `auth`, `caddy`, ...) |
| Stop / start | `docker compose stop` / `docker compose start` |
| Backup | `docker compose exec -T db pg_dump -U postgres -d postgres --clean --if-exists > backup-$(date +%F).sql` |
| Restore | `docker compose exec -T db psql -U postgres -d postgres < backup-YYYY-MM-DD.sql` |
| Delete **all** the data | `docker compose down -v` (also deletes the certificates) |

Daily backup at 3 am, kept 14 days (`crontab -e`):

```
0 3 * * * cd ~/kaleido && docker compose exec -T db pg_dump -U postgres -d postgres --clean --if-exists > ~/backups/kaleido-$(date +\%F).sql && find ~/backups -name 'kaleido-*.sql' -mtime +14 -delete
```

(create `~/backups` first, and copy the backups off the Pi from time to time).

## 10. Troubleshooting

| Symptom | Cause and fix |
| ------- | ------------- |
| Caddy logs `challenge failed` / no certificate | DNS records not pointing to your IP yet, or ports 80/443 not forwarded to the Pi. Fix, then `docker compose restart caddy`. |
| Local network only: Caddy logs `This call has not been granted` or `Invalid signature` | the OVH keys are wrong or lack a right on `/domain/zone/<your-domain>/*`: create new ones, then `docker compose up -d`. |
| Bind for `127.0.0.1:3000` failed: port is already allocated | another program uses the port: set another `APP_PORT` in `.env` (Caddy does not use it). |
| Sign-in works but you are sent back to `localhost` | `SITE_URL` / `ADDITIONAL_REDIRECT_URLS` still set to localhost: fix `.env`, then `docker compose up -d`. |
| Pages fail with `PGRST125 Invalid path` | `SUPABASE_PUBLIC_URL` contains a path (`/rest/v1`) or a trailing `/`: fix it, then `docker compose up -d --build`. |
| GitHub: "redirect_uri is not associated with this application" | `https://api.kaleido.arakeri.net/auth/v1/callback` (with the port if you use one) is missing from the redirect URIs of the OAuth App. |
| After GitHub / Discord you land on `localhost:3000` | the app runs a version without the `X-Forwarded-Host` handling of `app/auth/callback/route.ts`: `git pull && docker compose up -d --build`. |
| Discord: "Invalid OAuth2 redirect_uri" | the redirect is missing in the Discord application. |
| `Unsupported provider: provider is not enabled` | `GITHUB_ENABLED` / `DISCORD_ENABLED` is not `true`: fix `.env`, then `docker compose up -d`. |
| Sign-in fails after `generate-keys.sh` was run again | the keys built into the app image are the old ones: `docker compose up -d --build`. |
| The build is killed (exit code 137) | not enough memory: check the swap (`free -h`). |
