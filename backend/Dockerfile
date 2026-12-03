# NGO Connector API (Express + Socket.IO)
FROM node:20-alpine

WORKDIR /app

# Install production dependencies first, so this layer is cached
# until package.json / package-lock.json change.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src
COPY scripts ./scripts

# Uploaded files live here. Mount a volume on it to keep them across restarts.
RUN mkdir -p uploads && chown -R node:node /app

ENV NODE_ENV=production \
    PORT=5000

# Don't run as root inside the container
USER node

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:${PORT}/health || exit 1

CMD ["node", "src/server.js"]
