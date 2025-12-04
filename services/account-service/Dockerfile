FROM node:18-alpine
WORKDIR /app
COPY corebank/services/account-service/package.json ./
RUN npm ci
COPY corebank/services/account-service/tsconfig.json ./
COPY corebank/services/account-service/src ./src
COPY corebank/shared ./shared
ENV PORT=9004
CMD ["node", "-e", "require('ts-node/register'); require('./src/app.ts')"]
