FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --production
COPY . .
ENV PORT=4500
EXPOSE 4500
CMD ["node", "src/server.js"]
