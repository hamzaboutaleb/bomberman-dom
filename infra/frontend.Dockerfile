FROM node:24-bookworm-slim AS build

WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci

COPY frontend/babel.config.js ./
COPY frontend/src ./src
COPY frontend/dist/index.html ./dist/index.html
COPY frontend/dist/img ./dist/img
RUN npm run build \
    && sed -i '/<title>/a\    <meta name="websocket-path" content="/ws" />' dist/index.html

FROM nginx:stable-alpine

COPY infra/frontend.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY frontend/core/ /usr/share/nginx/html/core/
