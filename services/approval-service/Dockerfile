FROM node:18-alpine
WORKDIR /app
COPY corebank/services/approval-service/package.json ./
RUN npm ci
COPY corebank/services/approval-service/tsconfig.json ./
COPY corebank/services/approval-service/src ./src
COPY corebank/shared ./shared
ENV PORT=9006
CMD ["node", "-e", "require('ts-node/register'); require('./src/app.ts')"]
