FROM node:24-bookworm-slim AS build
WORKDIR /app
ADD racing.tar.gz ./
RUN npm ci --omit=dev --no-audit --no-fund && ./node_modules/.bin/vite build

FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/ ./
RUN mkdir -p .local && chown node:node .local
USER node
ENV NODE_ENV=production
EXPOSE 10000
CMD ["node", "server/online.mjs"]
