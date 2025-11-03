# 1. Base image with Node.js
FROM node:22-alpine

# 2. Set working directory
WORKDIR /app

# 3. Copy dependencies separately to leverage Docker cache
COPY package.json ./

# 4. Install dependencies
RUN yarn install

# 5. Copy all files
COPY . .

# 6. Build the Next.js app
RUN yarn build

ENV NODE_ENV=production
ENV PORT=3000

# 7. Expose port
EXPOSE 3000

# 8. Start the app
CMD ["yarn", "start"]