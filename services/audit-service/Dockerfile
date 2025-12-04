FROM node:18-alpine
WORKDIR /app
COPY corebank/services/audit-service/package.json ./
RUN npm ci
COPY corebank/services/audit-service/tsconfig.json ./
COPY corebank/services/audit-service/src ./src
COPY corebank/shared ./shared
ENV PORT=9009
CMD ["node", "-e", "require('ts-node/register'); require('./src/app.ts')"]
