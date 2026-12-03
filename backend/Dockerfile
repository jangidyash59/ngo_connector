# NGO Connector API (Express + Socket.IO)

# ---------- Stage 1: install production dependencies ----------
FROM node:20-alpine AS deps

WORKDIR /app

# Copy only the package files first, so this layer is cached until
# package.json / package-lock.json change.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ---------- Stage 2: runtime image ----------
# Starts clean and copies in only node_modules and the source code,
# so the npm cache and package-manager leftovers stay in stage 1.
FROM node:20-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production \
    PORT=5000

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src
COPY --chown=node:node scripts ./scripts

# Uploaded files live here. Mount a volume on it to keep them across restarts.
RUN mkdir -p uploads && chown node:node uploads

# Don't run as root inside the container
USER node

EXPOSE 5000

# PORT is read at runtime, so this also works on hosts that set their own
# PORT (e.g. Render sets 10000).
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- "http://localhost:${PORT}/health" || exit 1

CMD ["node", "src/server.js"]
