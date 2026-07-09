FROM node:18-bullseye-slim as builder

WORKDIR /app
ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY voice-orb/electron/package*.json ./
RUN npm install

FROM node:18-bullseye-slim
WORKDIR /app
ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y libgtk-3-0 libnss3 libxss1 libasound2 libatk-bridge2.0-0 libatspi2.0-0 libgbm1 libxcomposite1 libxdamage1 libxrandr2 libxfixes3 libgconf-2-4 libpangocairo-1.0-0 libpango-1.0-0 \
  && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/node_modules ./node_modules
COPY voice-orb/electron ./

ENV DISPLAY=:0
CMD ["npm", "start"]
