# syntax=docker/dockerfile:1

# ---- build: vite build with base /leads/ ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Route API calls through this container's nginx (same origin, no CORS preflight).
ENV VITE_CRM_PROXY=1
RUN npx vite build \
 && mkdir -p /site \
 && cp -r dist /site/leads

# ---- runtime: static files + /api/mobile proxy to standoutdev.com ----
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runner
# Explicit mode: files copied from some external drives arrive as 0700.
COPY --chown=0:0 --chmod=0644 nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=nginx:nginx /site /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
