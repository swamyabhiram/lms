FROM node:20-alpine

WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev

COPY server.js ./
COPY index.html styles.css ./
COPY data ./data
COPY js ./js
COPY api ./api

RUN mkdir -p /app/data/db

ENV NODE_ENV=production \
    PORT=8765 \
    HOST=0.0.0.0 \
    DATA_DIR=/app/data/db

EXPOSE 8765

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8765/api/health || exit 1

CMD ["node", "server.js"]
