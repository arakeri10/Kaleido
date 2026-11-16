# syntax=docker/dockerfile:1

# 1. dependencies (scripts skipped: the Supabase CLI binary is not needed in the image)
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# 2. production build
FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The real Supabase URL and key are read at runtime (SUPABASE_URL / SUPABASE_ANON_KEY, see lib/supabase/index.ts).
# The build has no database: "compile" mode skips prerendering, so every page is rendered on request.
ARG NEXT_PUBLIC_SUPABASE_URL=http://localhost:8000
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=build-placeholder
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx next build --experimental-build-mode=compile

# 3. runtime image: production dependencies + build output only
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=build --chown=node:node /app/.next ./.next
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start"]
