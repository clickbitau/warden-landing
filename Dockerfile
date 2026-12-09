FROM node:22-alpine AS deps
WORKDIR /app/site
COPY site/package.json site/package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app/site
COPY --from=deps /app/site/node_modules ./node_modules
COPY site/ .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app/site
ENV NODE_ENV=production
COPY --from=builder /app/site .
EXPOSE 3000
CMD ["npm", "start"]
