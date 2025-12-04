FROM node:18-alpine
WORKDIR /app
COPY corebank/services/transaction-service/package.json ./
RUN npm ci
COPY corebank/services/transaction-service/tsconfig.json ./
COPY corebank/services/transaction-service/src ./src
COPY corebank/shared ./shared
ENV PORT=9005
CMD ["node", "-e", "require('ts-node/register'); require('./src/app.ts')"]
