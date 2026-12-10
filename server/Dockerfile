FROM node:20-alpine
WORKDIR /app

# Install only production dependencies (no nodemon)
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
EXPOSE 5000
CMD ["node", "server.js"]