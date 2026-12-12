FROM node:22-alpine AS base
WORKDIR /app
ENV HOST=0.0.0.0
COPY package.json package-lock.json ./

FROM base AS dev
ENV NODE_ENV=development
RUN npm ci
COPY . .
CMD ["npx", "nodemon", "-L", "server.js"]

FROM base AS production
ENV NODE_ENV=production
ENV PORT=10000
RUN npm ci --omit=dev && npm cache clean --force
COPY . .
RUN mkdir -p /app/uploads/media && chown -R node:node /app
USER node
EXPOSE 10000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=5 CMD wget -qO- http://127.0.0.1:${PORT}/api/health || exit 1
CMD ["node", "server.js"]
