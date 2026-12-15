FROM node:24-bookworm-slim
WORKDIR /app/backend
COPY FixlyV3/backend/package*.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY FixlyV3/backend/src ./src
COPY FixlyV3/backend/server.js FixlyV3/backend/comprobar.js ./
COPY FixlyV3/html /app/html
COPY FixlyV3/css /app/css
COPY FixlyV3/js /app/js
COPY FixlyV3/img /app/img
ENV NODE_ENV=production HOST=0.0.0.0 DB_READ_ONLY=true DB_USER=fixly_eval DB_HOST=mysql.railway.internal DB_PORT=3306 DB_NAME=railway DB_SSL_MODE=verify-ca
USER node
CMD ["sh", "-c", "node comprobar.js && exec node server.js"]
