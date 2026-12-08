FROM node:21-alpine3.17

WORKDIR /app

COPY package*.json ./

# ARG BACKEND_URL
# ENV BACKEND_URL=${BACKEND_URL}
# --build-arg BACKEND_URL=localhost:3000

RUN npm install

COPY . .

RUN npm run build

EXPOSE 3001


CMD ["npm", "run", "dev"]
