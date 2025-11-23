# Guía de Despliegue para Solanabeacon.com

Esta guía detalla paso a paso cómo llevar tu aplicación a producción en tu propio dominio.

## 1. Requisitos Previos
*   **Dominio**: Ya lo tienes (`solanabeacon.com`).
*   **Servidor VPS**: Necesitas alquilar un servidor virtual (recomendado: Ubuntu 22.04 o 24.04).
    *   Proveedores sugeridos: DigitalOcean (Droplet Basic), Hetzner, AWS (EC2), o Vultr.
    *   Recursos mínimos: 2 CPU, 4GB RAM (para soportar Next.js build y servicios).

## 2. Configuración DNS (En tu registrador de dominio)
Accede al panel donde compraste tu dominio y configura los **Registros DNS**:

| Tipo | Nombre (Host) | Valor (Destino) |
|------|---------------|-----------------|
| A    | @             | [IP_DE_TU_VPS]  |
| A    | www           | [IP_DE_TU_VPS]  |
| A    | api           | [IP_DE_TU_VPS]  |

*(Reemplaza `[IP_DE_TU_VPS]` con la dirección IP pública que te dé tu proveedor de servidor).*

## 3. Preparación del Servidor (VPS)
Conéctate a tu servidor vía SSH:
```bash
ssh root@tu_ip_vps
```

Ejecuta los siguientes comandos para instalar las herramientas necesarias:

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js (v18+), Docker, Nginx y Certbot
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs nginx docker.io docker-compose certbot python3-certbot-nginx

# Instalar PM2 (Gestor de procesos para Node)
sudo npm install -g pm2
```

## 4. Instalación del Proyecto
```bash
# Clonar tu repositorio (necesitarás subir tu código a GitHub/GitLab primero)
git clone https://github.com/tu-usuario/solanabeacon.git
cd solanabeacon

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
nano .env
# (Pega aquí tus claves reales: SOLANA_WALLET_PRIVATE_KEY, DATABASE_URL, etc.)
# IMPORTANTE: En producción, cambia DATABASE_URL para usar la IP local de docker o localhost si expones puertos.
```

## 5. Iniciar Servicios Base (Base de Datos)
```bash
# Iniciar PostgreSQL y Redis
sudo docker-compose up -d
```

## 6. Construir y Ejecutar Aplicaciones
```bash
# 1. Construir el Frontend
npm run build --workspace=frontend

# 2. Iniciar Backend con PM2
pm2 start backend/dist/index.js --name "backend" --env production

# 3. Iniciar Frontend con PM2
pm2 start "npm start --workspace=frontend" --name "frontend"

# Guardar lista de procesos para que inicien al reiniciar el servidor
pm2 save
pm2 startup
```

## 7. Configurar Nginx (Reverse Proxy)
Nginx servirá tu web en el puerto 80/443 y redirigirá el tráfico internamente.

Edita el archivo de configuración:
```bash
sudo nano /etc/nginx/sites-available/solanabeacon
```

Pega el siguiente contenido:

```nginx
# Frontend (solanabeacon.com)
server {
    server_name solanabeacon.com www.solanabeacon.com;

    location / {
        proxy_pass http://localhost:3000; # Puerto de Next.js
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Backend (api.solanabeacon.com) - Opcional, o usar /api en el bloque anterior
server {
    server_name api.solanabeacon.com;

    location / {
        proxy_pass http://localhost:3001; # Puerto del Backend
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Activa el sitio y reinicia Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/solanabeacon /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 8. Activar HTTPS (Candado de Seguridad)
Certbot configurará automáticamente los certificados SSL gratuitos de Let's Encrypt.

```bash
sudo certbot --nginx -d solanabeacon.com -d www.solanabeacon.com -d api.solanabeacon.com
```

¡Listo! Tu aplicación debería estar accesible en `https://solanabeacon.com`.
