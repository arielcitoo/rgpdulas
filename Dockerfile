### STAGE 1: Build ###
FROM node:20.3.1-alpine AS build
WORKDIR /usr/src/app

# Configurar variables de entorno
ENV CYPRESS_INSTALL_BINARY=0

COPY package.json package-lock.json decorate-angular-cli.js .npmrc* ./
RUN npm ci
COPY . .
RUN npm run build --configuration=production --aot=true 

### STAGE 2: Run ###
FROM nginx:1.17.1-alpine
COPY --from=build /usr/src/app/dist/apps/plataforma /usr/share/nginx/html
COPY ./nginx/nginx.conf /etc/nginx/nginx.conf
COPY ./entrypoint.sh .

RUN chmod +x ./entrypoint.sh

CMD ["sh", "./entrypoint.sh"]
