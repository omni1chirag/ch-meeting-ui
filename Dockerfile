# -----------------------
# Builder
# -----------------------
FROM node:20-alpine AS builder

WORKDIR /app
ARG PROFILE=qa
ENV APP_PROFILE=${PROFILE}

COPY package.json package-lock.json* ./
RUN npm ci --prefer-offline --no-audit --progress=false \
    && npm cache clean --force

COPY . .
COPY env/.env.${PROFILE} .env

RUN npm run build
RUN npm prune --production 

# -----------------------
# Runtime
# -----------------------
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Create non-root user (Alpine style)
RUN addgroup -g 1001 -S nodejs \
 && adduser -S -u 1001 -G nodejs nextjs
RUN chown -R nextjs:nodejs /app

# Copy only what is needed to run
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/.env ./.env

USER nextjs
EXPOSE 3000

CMD ["npm", "run", "start"]
