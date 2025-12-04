FROM node:18-alpine
WORKDIR /app
COPY corebank/services/notification-service/package.json ./
RUN npm ci
COPY corebank/services/notification-service/tsconfig.json ./
COPY corebank/services/notification-service/src ./src
COPY corebank/shared ./shared
ENV PORT=9008
CMD ["node", "-e", "require('ts-node/register'); require('./src/app.ts')"]
