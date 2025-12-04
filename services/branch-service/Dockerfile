FROM node:18-alpine
WORKDIR /app
COPY corebank/services/branch-service/package.json ./
RUN npm ci
COPY corebank/services/branch-service/tsconfig.json ./
COPY corebank/services/branch-service/src ./src
COPY corebank/shared ./shared
ENV PORT=9007
CMD ["node", "-e", "require('ts-node/register'); require('./src/app.ts')"]
