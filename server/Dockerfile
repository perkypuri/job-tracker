FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

# Install only production dependencies (no nodemon)
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Run as the built-in non-root user instead of root
USER node

EXPOSE 5000
CMD ["node", "server.js"]