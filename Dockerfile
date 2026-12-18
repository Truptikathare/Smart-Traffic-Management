FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y g++

WORKDIR /app
COPY . .

RUN g++ -std=c++17 algorithms.cpp -O2 -o algorithms

EXPOSE 10000

CMD ["node", "server.js"]