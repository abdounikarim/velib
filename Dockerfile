# Development image: the code is mounted from the host, see compose.yaml.
FROM node:26-alpine AS dev
WORKDIR /app
# Node.js 25+ no longer ships Corepack: install it to get the pnpm version
# pinned in package.json.
RUN npm install --global corepack && corepack enable
COPY package.json pnpm-lock.yaml ./
RUN corepack install
EXPOSE 5173
CMD ["sh", "-c", "pnpm install --frozen-lockfile && pnpm dev --host 0.0.0.0"]
