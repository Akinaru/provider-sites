# One image per provider: build with --build-arg PROVIDER=<folder in content/>
FROM node:22-alpine AS build
ARG PROVIDER=akilabs
ENV PROVIDER=$PROVIDER
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=80
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY server.mjs package.json ./
EXPOSE 80
CMD ["node", "server.mjs"]
