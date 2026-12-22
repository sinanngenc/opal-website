# syntax=docker/dockerfile:1

# TR: İki aşamalı imaj. İlk aşama siteyi Eleventy ile derler; ikincisi yalnız
#     derlenmiş dosyaları ve küçük statik sunucuyu taşır. node_modules, kaynak
#     şablonlar ve npm son imaja girmez. İmaj harici bir ters vekilin (nginx)
#     arkasında çalışmak üzere tasarlandı.
# EN: Two-stage image. The first stage builds the site with Eleventy; the
#     second carries only the built files and the small static server.
#     node_modules, source templates and npm never reach the final image. The
#     image is designed to run behind an external reverse proxy (nginx).

# TR: Node sürümü derleme sırasında değiştirilebilir (compose.yaml → build.args).
# EN: The Node version can be overridden at build time (compose.yaml → build.args).
ARG NODE_IMAGE_TAG=24-alpine

# ---------- 1) build ----------
FROM node:${NODE_IMAGE_TAG} AS build
WORKDIR /app

# TR: Önce yalnız paket dosyaları kopyalanır; içerik değişince bağımlılık
#     katmanı önbellekten gelir. `npm ci` kilit dosyasına birebir uyar.
# EN: Package files are copied first so the dependency layer stays cached when
#     only content changes. `npm ci` installs exactly what the lockfile says.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY eleventy.config.js ./
COPY src ./src
RUN npm run build

# ---------- 2) runtime ----------
FROM node:${NODE_IMAGE_TAG} AS runtime

# TR: Çalışma anında npm'e gerek yok; saldırı yüzeyini küçültmek için silinir.
# EN: npm is not needed at runtime; removing it shrinks the attack surface.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx \
           /usr/local/bin/corepack /opt/yarn-*

WORKDIR /app
ENV NODE_ENV=production \
    SITE_ROOT=/app/_site \
    HOST=0.0.0.0 \
    PORT=8080

COPY server/static-server.js ./server/static-server.js
COPY --from=build /app/_site ./_site

# TR: Süreç root değil, imajla gelen yetkisiz "node" kullanıcısıyla çalışır.
# EN: The process runs as the image's unprivileged "node" user, not root.
USER node

EXPOSE ${PORT}

# TR: Ana sayfa yanıt vermiyorsa konteyner "unhealthy" görünür.
# EN: The container is reported unhealthy when the home page stops answering.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+process.env.PORT+'/').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]

CMD ["node", "server/static-server.js"]
