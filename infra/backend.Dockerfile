FROM node:24-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production

COPY backend/package*.json ./
RUN npm ci --omit=dev

COPY backend/*.js ./

USER node
EXPOSE 8081
CMD ["node", "server.js"]
