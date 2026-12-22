# Stage 1: Build
FROM node:18-bullseye AS builder
WORKDIR /app

# Install system dependencies for better-sqlite3
RUN apt-get update && apt-get install -y python3 make g++

COPY package*.json ./
RUN npm install

COPY . .
# Ensure the database directory exists in the build stage
RUN mkdir -p data

# Run build
RUN npm run build

# Stage 2: Runtime
FROM node:18-bullseye-slim AS runner
WORKDIR /app

ENV NODE_ENV=production

# Re-install system deps in final runner for runtime native modules if needed
# but slim is usually okay if we copy node_modules carefully.
# However, better-sqlite3 needs the compiled binary.
RUN apt-get update && apt-get install -y --no-install-recommends libsqlite3-dev && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data

# Expose port (Render uses PORT env var, defaults to 10000 in user's prompt)
EXPOSE 10000
ENV PORT 10000

# Start Next server
CMD ["npm", "start", "--", "-p", "10000"]
