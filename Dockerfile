# Beyza · tek konteyner: FastAPI + derlenmiş SPA + OCR için Node
FROM node:24-slim AS web
WORKDIR /app
ENV pnpm_config_strict_dep_builds=false pnpm_config_verify_deps_before_run=false
RUN corepack enable && corepack prepare pnpm@11.25.0 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY index.html vite.config.ts tsconfig.json ./
COPY src ./src
COPY public ./public
RUN pnpm build && pnpm prune --prod

FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 DATA_DIR=/data BEYZA_ORIGIN=http://127.0.0.1:8000
RUN apt-get update && apt-get install -y --no-install-recommends fonts-dejavu-core curl && rm -rf /var/lib/apt/lists/* \
 && useradd --system --create-home --home-dir /app beyza && mkdir /data && chown beyza:beyza /data
COPY --from=web /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY --from=web /app/node_modules ./node_modules
COPY --from=web /app/dist ./dist
COPY server ./server
USER beyza
EXPOSE 8000
VOLUME /data
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD curl -fs http://127.0.0.1:8000/ready || exit 1
CMD ["python","-m","uvicorn","server.main:app","--host","0.0.0.0","--port","8000","--no-access-log","--proxy-headers"]