FROM node:18-alpine
WORKDIR /app
COPY corebank/services/auth-service/package.json ./
RUN npm ci
COPY corebank/services/auth-service/tsconfig.json ./
COPY corebank/services/auth-service/src ./src
COPY corebank/shared ./shared
ENV PORT=9001
CMD ["node", "-e", "require('ts-node/register'); require('./src/app.ts')"]
