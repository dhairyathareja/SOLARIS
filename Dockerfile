# Combined production image for SCAPE single-service ECS deployment:
# builds Vite frontend + bundles Python FastAPI compute service and Node API gateway.
FROM node:20-slim AS frontend-build

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM node:20-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv \
  && rm -rf /var/lib/apt/lists/* \
  && python3 -m venv /opt/venv

ENV PATH="/opt/venv/bin:${PATH}" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHON_SERVICE_URL=http://127.0.0.1:5000 \
    FRONTEND_DIST=/app/frontend/dist \
    PORT=8000

COPY api/python/requirements.txt api/python/requirements.txt
RUN pip install --no-cache-dir -r api/python/requirements.txt

COPY api/node/package*.json api/node/
RUN cd api/node && npm ci --omit=dev --no-audit --no-fund

COPY api/python/ api/python/
COPY api/node/ api/node/
COPY --from=frontend-build /app/frontend/dist frontend/dist

EXPOSE 8000
CMD ["sh", "-c", "(cd /app/api/python && uvicorn main:app --host 127.0.0.1 --port 5000) & cd /app/api/node && exec node server.js"]
