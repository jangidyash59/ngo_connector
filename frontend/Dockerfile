# ---------- Stage 1: build the React app ----------
FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
# BuildKit cache mount: downloaded packages are kept between builds, so a
# rebuild (or a retry after a network error) doesn't download everything again.
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund --fetch-retries=5 --fetch-retry-maxtimeout=120000

COPY public ./public
COPY src ./src

# Create React App bakes REACT_APP_* values into the bundle at BUILD time,
# so they are build args, not runtime env vars. They are the URLs the
# user's BROWSER calls, so "localhost" means the user's machine.
ARG REACT_APP_API_URL=http://localhost:5000/api
ARG REACT_APP_SOCKET_URL=http://localhost:5000
ENV REACT_APP_API_URL=$REACT_APP_API_URL \
    REACT_APP_SOCKET_URL=$REACT_APP_SOCKET_URL \
    GENERATE_SOURCEMAP=false \
    CI=false

RUN npm run build

# ---------- Stage 2: serve the static files with nginx ----------
# The final image has only nginx + the built files (no Node, no node_modules).
# nginx-unprivileged runs as a non-root user (uid 101), so it listens on
# 8080 instead of 80 (ports below 1024 need root).
FROM nginxinc/nginx-unprivileged:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 8080

# 127.0.0.1, not localhost: inside the container localhost resolves to IPv6 ::1
# first, which the server may not listen on, so the check would fail.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
