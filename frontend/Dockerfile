# ---- Etapa 1: Desarrollo (usada por docker-compose.yml) ----
FROM node:22-alpine AS dev

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . ./

EXPOSE 3001
CMD ["npm", "start"]

# ---- Etapa 2: Build de producción (Vite) ----
FROM dev AS builder
RUN npm run build

# ---- Etapa 3: Producción ligera con Nginx ----
FROM nginx:alpine AS prod

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
