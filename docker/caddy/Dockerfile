# Caddy with the OVH DNS plugin, for docker-compose.local.yml:
# Let's Encrypt checks the domains through a DNS record (DNS-01), so the server does not need to be reachable from the Internet.
FROM caddy:2.10.2-builder AS builder
RUN xcaddy build --with github.com/caddy-dns/ovh@v1.1.0

FROM caddy:2.10.2
COPY --from=builder /usr/bin/caddy /usr/bin/caddy
