FROM node:18-alpine
WORKDIR /app
COPY corebank/services/gateway/package.json ./
RUN npm ci
COPY corebank/services/gateway/tsconfig.json ./
COPY corebank/services/gateway/src ./src
ENV PORT=8000
CMD ["node", "-e", "require('ts-node/register'); require('./src/app.ts')"]
