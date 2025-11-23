# 🚀 Guía de Deployment en Linode - Solana Beacon

## 📋 Requisitos Previos

- Cuenta de Linode activa
- Dominio configurado (apuntando a tu servidor Linode)
- Acceso SSH a tu servidor

---

## 🖥️ Paso 1: Crear Servidor Linode

1. **Crear un Linode:**
   - Tipo: Ubuntu 22.04 LTS
   - Plan recomendado: Linode 4GB o superior
   - Región: Elige la más cercana a tus usuarios

2. **Configuración inicial:**
   ```bash
   # Actualizar sistema
   sudo apt update && sudo apt upgrade -y
   
   # Instalar dependencias básicas
   sudo apt install -y curl git build-essential
   ```

---

## 🔧 Paso 2: Instalar Node.js y npm

```bash
# Instalar Node.js 20.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verificar instalación
node --version  # Debe ser v20.x.x
npm --version   # Debe ser 10.x.x
```

---

## 🐳 Paso 3: Instalar Docker y Docker Compose

```bash
# Instalar Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Agregar usuario al grupo docker
sudo usermod -aG docker $USER

# Instalar Docker Compose
sudo apt install -y docker-compose

# Verificar instalación
docker --version
docker-compose --version
```

**Importante:** Cierra sesión y vuelve a conectarte para que los cambios de grupo surtan efecto.

---

## 📦 Paso 4: Clonar y Configurar el Proyecto

```bash
# Clonar repositorio
git clone https://github.com/creadortick-3105/solanabeacon.git
cd solanabeacon

# Instalar dependencias
npm install

# Crear archivo .env desde el ejemplo
cp .env.example .env
```

---

## ⚙️ Paso 5: Configurar Variables de Entorno

Edita el archivo `.env`:

```bash
nano .env
```

**Configuración para producción:**

```env
# Node Environment
NODE_ENV=production

# Server Configuration
PORT=3001
FRONTEND_URL=https://tudominio.com

# Solana Configuration
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
SOLANA_COMMITMENT=confirmed
SOLANA_NETWORK=mainnet-beta

# Database (PostgreSQL)
DATABASE_URL=postgresql://solanabeacon:TU_PASSWORD_SEGURO@localhost:5432/solanabeacon
DB_HOST=localhost
DB_PORT=5432
DB_NAME=solanabeacon
DB_USER=solanabeacon
DB_PASSWORD=TU_PASSWORD_SEGURO

# Redis
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379

# Security
JWT_SECRET=TU_JWT_SECRET_MUY_LARGO_Y_ALEATORIO
SESSION_SECRET=TU_SESSION_SECRET_MUY_LARGO_Y_ALEATORIO

# API Keys (si usas servicios externos)
STRIPE_SECRET_KEY=tu_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=tu_stripe_publishable_key

# Logging
LOG_LEVEL=info
```

**⚠️ IMPORTANTE:** Cambia TODOS los valores de ejemplo por valores seguros.

---

## 🗄️ Paso 6: Iniciar Servicios Docker

```bash
# Iniciar PostgreSQL y Redis
docker-compose up -d

# Verificar que estén corriendo
docker-compose ps
```

---

## 🏗️ Paso 7: Build del Proyecto

```bash
# Build backend y frontend
npm run build

# Verificar que los builds se completaron
ls -la backend/dist
ls -la frontend/.next
```

---

## 🌐 Paso 8: Configurar Nginx como Reverse Proxy

```bash
# Instalar Nginx
sudo apt install -y nginx

# Crear configuración del sitio
sudo nano /etc/nginx/sites-available/solanabeacon
```

**Contenido del archivo:**

```nginx
server {
    listen 80;
    server_name tudominio.com www.tudominio.com;

    # Redirigir todo a HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name tudominio.com www.tudominio.com;

    # Certificados SSL (se configurarán con Certbot)
    ssl_certificate /etc/letsencrypt/live/tudominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/tudominio.com/privkey.pem;

    # Configuración SSL moderna
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Frontend (Next.js)
    location / {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Límites de tamaño
    client_max_body_size 10M;
}
```

```bash
# Activar el sitio
sudo ln -s /etc/nginx/sites-available/solanabeacon /etc/nginx/sites-enabled/

# Eliminar sitio por defecto
sudo rm /etc/nginx/sites-enabled/default

# Verificar configuración
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
```

---

## 🔒 Paso 9: Configurar SSL con Let's Encrypt

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado SSL
sudo certbot --nginx -d tudominio.com -d www.tudominio.com

# Verificar renovación automática
sudo certbot renew --dry-run
```

---

## 🔄 Paso 10: Configurar PM2 para Gestión de Procesos

```bash
# Instalar PM2 globalmente
sudo npm install -g pm2

# Crear archivo de configuración PM2
nano ecosystem.config.js
```

**Contenido de `ecosystem.config.js`:**

```javascript
module.exports = {
  apps: [
    {
      name: 'solanabeacon-backend',
      cwd: './backend',
      script: 'dist/index.js',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    },
    {
      name: 'solanabeacon-frontend',
      cwd: './frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3002',
      instances: 1,
      env: {
        NODE_ENV: 'production',
        PORT: 3002
      },
      error_file: './logs/frontend-error.log',
      out_file: './logs/frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
```

```bash
# Iniciar aplicaciones con PM2
pm2 start ecosystem.config.js

# Guardar configuración PM2
pm2 save

# Configurar PM2 para iniciar al arranque
pm2 startup
# Ejecuta el comando que PM2 te muestre

# Verificar estado
pm2 status
pm2 logs
```

---

## 🔥 Paso 11: Configurar Firewall

```bash
# Permitir SSH, HTTP y HTTPS
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'

# Activar firewall
sudo ufw enable

# Verificar estado
sudo ufw status
```

---

## 📊 Paso 12: Monitoreo y Logs

```bash
# Ver logs de PM2
pm2 logs

# Ver logs de Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Ver logs de Docker
docker-compose logs -f
```

---

## 🔄 Actualización del Proyecto

Cuando necesites actualizar el código:

```bash
# Detener aplicaciones
pm2 stop all

# Actualizar código
git pull origin main

# Reinstalar dependencias si es necesario
npm install

# Rebuild
npm run build

# Reiniciar aplicaciones
pm2 restart all
```

---

## 🆘 Troubleshooting

### El sitio no carga:
```bash
# Verificar que los servicios estén corriendo
pm2 status
docker-compose ps
sudo systemctl status nginx

# Verificar logs
pm2 logs
```

### Error de conexión a base de datos:
```bash
# Verificar que PostgreSQL esté corriendo
docker-compose ps postgres

# Verificar conexión
docker exec -it solanabeacon-postgres psql -U solanabeacon -d solanabeacon
```

### Problemas de SSL:
```bash
# Renovar certificado manualmente
sudo certbot renew

# Verificar configuración de Nginx
sudo nginx -t
```

---

## 📝 Checklist Final

- [ ] Servidor Linode creado y configurado
- [ ] Node.js y npm instalados
- [ ] Docker y Docker Compose instalados
- [ ] Proyecto clonado desde GitHub
- [ ] Variables de entorno configuradas
- [ ] Base de datos y Redis corriendo
- [ ] Proyecto compilado (build)
- [ ] Nginx configurado
- [ ] SSL configurado con Let's Encrypt
- [ ] PM2 configurado y aplicaciones corriendo
- [ ] Firewall configurado
- [ ] Dominio apuntando al servidor

---

## 🎉 ¡Listo!

Tu aplicación Solana Beacon debería estar corriendo en:
- **Frontend:** https://tudominio.com
- **API:** https://tudominio.com/api

---

## 📧 Soporte

Para cualquier problema, contacta a: solanabeacon2.0@gmail.com
