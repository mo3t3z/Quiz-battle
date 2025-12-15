# ---------- Build Stage ----------
FROM node:18 AS builder
WORKDIR /app

# Copie package.json + install
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copie du code + build
COPY . .
RUN npm run build

# ---------- Production Stage ----------
FROM nginx:alpine
# Copie de la config nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copie du build React dans nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Le conteneur exposera le port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
