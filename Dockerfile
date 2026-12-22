FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY server server
COPY web web
COPY tsconfig.json vite.config.ts ./
RUN npm run build && npm prune --omit=dev
FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/dist dist
COPY package.json tsconfig.json ./
COPY server server
COPY web web
COPY seed seed
COPY public/fonts public/fonts
COPY public/media public/media
ADD https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem /app/rds.pem
RUN chmod 644 /app/rds.pem
ENV NODE_ENV=production DATA_DIR=/tmp/portfolio
USER node
EXPOSE 3000
CMD ["node","--import","tsx","server/main.tsx"]
