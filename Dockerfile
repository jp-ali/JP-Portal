FROM node:22-bookworm-slim AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
COPY shared ./shared
RUN npm run build

FROM node:22-bookworm-slim AS backend-deps
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

FROM node:22-bookworm-slim
ARG REPOSITORY
RUN apt-get update && apt-get install -y --no-install-recommends fonts-dejavu-core && rm -rf /var/lib/apt/lists/*
LABEL org.opencontainers.image.source="https://github.com/${REPOSITORY}"
ENV NODE_ENV=production PORT=3001
WORKDIR /app
COPY --chown=node:node package.json ./package.json
COPY --from=frontend --chown=node:node /app/dist ./dist
COPY --chown=node:node src/domain ./src/domain
COPY --chown=node:node shared ./shared
COPY --from=backend-deps --chown=node:node /app/backend/node_modules ./backend/node_modules
COPY --chown=node:node backend/package.json ./backend/package.json
COPY --chown=node:node backend/src ./backend/src
COPY --chown=node:node backend/scripts/createOwner.js ./backend/scripts/createOwner.js
COPY --chown=node:node backend/scripts/whiteLabelCompatibility.js ./backend/scripts/whiteLabelCompatibility.js
COPY --chown=node:node backend/assets ./backend/assets
USER node
EXPOSE 3001
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3001/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "backend/src/server.js"]
