# 🚀 Guía de Instalación Paso a Paso - Módulo 1

## Solana Beacon - Configuración del Proyecto y Dependencias

Esta guía te llevará paso a paso para configurar completamente el **Módulo 1** del proyecto Solana Beacon.

---

## 📋 Pre-requisitos

Antes de comenzar, asegúrate de tener instalado:

### 1. Node.js y npm
```bash
# Verificar versión de Node.js (debe ser 18 o superior)
node --version
# Debe mostrar: v18.x.x o superior

# Verificar versión de npm (debe ser 9 o superior)
npm --version
# Debe mostrar: 9.x.x o superior
```

**Si no tienes Node.js instalado:**
```bash
# En Ubuntu 24.04
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verificar instalación
node --version
npm --version
```

### 2. Docker y Docker Compose
```bash
# Verificar Docker
docker --version
# Debe mostrar: Docker version 24.x.x o superior

# Verificar Docker Compose
docker compose version
# Debe mostrar: Docker Compose version v2.x.x o superior
```

**Si no tienes Docker instalado:**
```bash
# Instalar Docker en Ubuntu 24.04
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-v2

# Agregar tu usuario al grupo docker (para no usar sudo)
sudo usermod -aG docker $USER

# Cerrar sesión y volver a iniciar para aplicar cambios
# O ejecutar:
newgrp docker

# Verificar instalación
docker --version
docker compose version
```

### 3. Git (opcional pero recomendado)
```bash
git --version
```

---

## 🏗️ Paso 1: Navegar al Directorio del Proyecto

```bash
# El proyecto ya está creado en:
cd /home/bigtraderblack/.gemini/antigravity/playground/fiery-whirlpool

# Verificar que estás en el directorio correcto
pwd
# Debe mostrar: /home/bigtraderblack/.gemini/antigravity/playground/fiery-whirlpool

# Ver estructura de archivos
ls -la
```

Deberías ver:
- `package.json`
- `.env.example`
- `docker-compose.yml`
- `README.md`
- `.gitignore`
- Carpetas: `backend/`, `frontend/`

---

## 🔧 Paso 2: Configurar Variables de Entorno

### 2.1 Copiar el archivo de ejemplo
```bash
cp .env.example .env
```

### 2.2 Editar el archivo .env
```bash
# Abrir con tu editor favorito (nano, vim, o VSCode)
nano .env
```

### 2.3 Configurar las variables CRÍTICAS

**IMPORTANTE:** Debes configurar estas variables antes de continuar:

```bash
# ==========================================
# CONFIGURACIÓN MÍNIMA REQUERIDA
# ==========================================

# 1. SOLANA RPC (puedes usar el público o crear uno en QuickNode)
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
SOLANA_NETWORK=mainnet-beta

# 2. TU WALLET PHANTOM (ya proporcionada)
SOLANA_WALLET_ADDRESS=Ez7oYZRs7BEjLAY2UeQ4MrC8eFTytRvMriTCcXfEnscS

# 3. CLAVE PRIVADA DE LA WALLET (CRÍTICO - MANTENER SECRETA)
# Exporta la clave privada desde Phantom:
# 1. Abre Phantom
# 2. Ve a Settings > Export Private Key
# 3. Copia la clave en formato Base58
SOLANA_WALLET_PRIVATE_KEY=TU_CLAVE_PRIVADA_AQUI

# 4. BASE DE DATOS (para desarrollo local)
DATABASE_URL=postgresql://solanabeacon:dev_password_change_in_production@localhost:5432/solanabeacon
REDIS_URL=redis://localhost:6379

# 5. API CONFIGURATION
PORT=3001
FRONTEND_URL=http://localhost:3000
API_BASE_URL=http://localhost:3001

# 6. OPENAI API (para agentes IA - OPCIONAL para empezar)
# Obtén tu API key en: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-tu_api_key_de_openai_aqui
OPENAI_MODEL=gpt-4-turbo-preview

# 7. STRIPE (OPCIONAL - para pagos)
# Obtén tus keys en: https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_tu_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_tu_stripe_publishable_key

# 8. SEGURIDAD
JWT_SECRET=cambia_esto_por_una_cadena_aleatoria_segura_de_al_menos_32_caracteres
API_KEYS=test_key_1,test_key_2

# 9. LOGGING
LOG_LEVEL=info
NODE_ENV=development
```

**Guardar y cerrar:**
- En nano: `Ctrl + X`, luego `Y`, luego `Enter`
- En vim: `Esc`, luego `:wq`, luego `Enter`

---

## 📦 Paso 3: Instalar Dependencias

### 3.1 Instalar dependencias del proyecto raíz
```bash
# Asegúrate de estar en el directorio raíz
cd /home/bigtraderblack/.gemini/antigravity/playground/fiery-whirlpool

# Instalar dependencias
npm install
```

**Esto instalará:**
- `concurrently` (para ejecutar frontend y backend simultáneamente)
- `typescript` (compilador TypeScript)

### 3.2 Instalar dependencias del backend
```bash
cd backend
npm install
```

**Esto instalará (~2-3 minutos):**
- Solana SDK (`@solana/web3.js`, `@coral-xyz/anchor`)
- Express y middleware (cors, helmet, etc.)
- PostgreSQL y Redis clients
- LangChain y OpenAI
- PDFKit para generación de PDFs
- Stripe SDK
- Y muchas más...

**Verificar instalación:**
```bash
ls node_modules/ | wc -l
# Debería mostrar más de 500 paquetes
```

### 3.3 Instalar dependencias del frontend
```bash
cd ../frontend
npm install
```

**Esto instalará (~2-3 minutos):**
- Next.js 14
- React 18
- Solana wallet adapters
- TailwindCSS
- Framer Motion (animaciones)
- Y más...

**Verificar instalación:**
```bash
ls node_modules/ | wc -l
# Debería mostrar más de 400 paquetes
```

### 3.4 Volver al directorio raíz
```bash
cd ..
pwd
# Debe mostrar: /home/bigtraderblack/.gemini/antigravity/playground/fiery-whirlpool
```

---

## 🐳 Paso 4: Iniciar Servicios con Docker

### 4.1 Iniciar PostgreSQL y Redis
```bash
# Iniciar contenedores en segundo plano
npm run docker:up

# O directamente con docker compose:
docker compose up -d
```

**Esto iniciará:**
- PostgreSQL en puerto 5432
- Redis en puerto 6379
- pgAdmin en puerto 5050 (interfaz web para administrar la base de datos)

### 4.2 Verificar que los contenedores están corriendo
```bash
docker ps
```

Deberías ver 3 contenedores:
- `solanabeacon-postgres`
- `solanabeacon-redis`
- `solanabeacon-pgadmin`

### 4.3 Verificar logs de los contenedores
```bash
# Ver logs de PostgreSQL
docker logs solanabeacon-postgres

# Ver logs de Redis
docker logs solanabeacon-redis
```

### 4.4 Acceder a pgAdmin (opcional)
```bash
# Abrir en el navegador:
# http://localhost:5050

# Credenciales:
# Email: admin@solanabeacon.com
# Password: admin
```

---

## ✅ Paso 5: Verificar la Configuración

### 5.1 Verificar estructura de archivos
```bash
tree -L 2 -I 'node_modules'
```

Deberías ver:
```
.
├── backend
│   ├── package.json
│   ├── tsconfig.json
│   └── src
├── frontend
│   ├── package.json
│   ├── tsconfig.json
│   └── next.config.js
├── package.json
├── .env
├── .env.example
├── docker-compose.yml
├── README.md
└── .gitignore
```

### 5.2 Verificar TypeScript
```bash
# En backend
cd backend
npx tsc --version
# Debe mostrar: Version 5.3.3

# En frontend
cd ../frontend
npx tsc --version
# Debe mostrar: Version 5.3.3

cd ..
```

### 5.3 Verificar conexión a la base de datos
```bash
# Conectar a PostgreSQL
docker exec -it solanabeacon-postgres psql -U solanabeacon -d solanabeacon

# Dentro de psql, ejecutar:
\dt
# Debería mostrar "Did not find any relations" (normal, aún no hay tablas)

# Salir de psql:
\q
```

### 5.4 Verificar conexión a Redis
```bash
# Conectar a Redis
docker exec -it solanabeacon-redis redis-cli

# Dentro de redis-cli, ejecutar:
PING
# Debería responder: PONG

# Salir:
exit
```

---

## 🎯 Paso 6: Compilar el Proyecto (Opcional)

### 6.1 Compilar backend
```bash
cd backend
npm run build
```

**Esto creará:**
- Carpeta `dist/` con el código JavaScript compilado

### 6.2 Verificar compilación
```bash
ls dist/
# Deberías ver archivos .js y .js.map
```

---

## 🧪 Paso 7: Prueba Rápida del Sistema

### 7.1 Crear archivo de prueba
```bash
cd backend/src
cat > test-connection.ts << 'EOF'
import { initializeSolanaConnection } from './solana/connection';
import { logger } from './utils/logger';

async function test() {
  try {
    logger.info('Testing Solana connection...');
    const manager = initializeSolanaConnection();
    const stats = await manager.getStats();
    logger.info('Connection successful!', stats);
    process.exit(0);
  } catch (error) {
    logger.error('Connection failed', { error });
    process.exit(1);
  }
}

test();
EOF
```

### 7.2 Ejecutar prueba
```bash
cd ..
npx tsx src/test-connection.ts
```

**Si todo está bien, verás:**
```
info: Testing Solana connection...
info: Solana connection initialized
info: Connection successful! { blockHeight: ..., slot: ..., ... }
```

---

## 📊 Resumen de Puertos Utilizados

| Servicio | Puerto | URL |
|----------|--------|-----|
| Frontend (Next.js) | 3000 | http://localhost:3000 |
| Backend API | 3001 | http://localhost:3001 |
| PostgreSQL | 5432 | localhost:5432 |
| Redis | 6379 | localhost:6379 |
| pgAdmin | 5050 | http://localhost:5050 |

---

## 🔍 Solución de Problemas Comunes

### Problema 1: Error "Cannot find module"
```bash
# Solución: Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

### Problema 2: Docker no inicia
```bash
# Verificar que Docker está corriendo
sudo systemctl status docker

# Iniciar Docker si está detenido
sudo systemctl start docker

# Reiniciar contenedores
docker compose down
docker compose up -d
```

### Problema 3: Puerto ya en uso
```bash
# Ver qué proceso está usando el puerto 3001
sudo lsof -i :3001

# Matar el proceso (reemplaza PID con el número mostrado)
kill -9 PID
```

### Problema 4: Permisos de Docker
```bash
# Agregar usuario al grupo docker
sudo usermod -aG docker $USER

# Aplicar cambios
newgrp docker
```

---

## ✅ Checklist Final del Módulo 1

Marca cada item cuando lo completes:

- [ ] Node.js 18+ instalado y verificado
- [ ] Docker y Docker Compose instalados
- [ ] Archivo `.env` creado y configurado
- [ ] Dependencias del proyecto raíz instaladas
- [ ] Dependencias del backend instaladas
- [ ] Dependencias del frontend instaladas
- [ ] Contenedores Docker corriendo (PostgreSQL, Redis, pgAdmin)
- [ ] Conexión a PostgreSQL verificada
- [ ] Conexión a Redis verificada
- [ ] Compilación de TypeScript exitosa
- [ ] Prueba de conexión a Solana exitosa

---

## 🎉 ¡Módulo 1 Completado!

Si todos los pasos anteriores funcionaron correctamente, **¡felicidades!** Has completado exitosamente el Módulo 1.

### Próximos Pasos:

1. **Módulo 2**: Integración con Solana RPC y wallet Phantom
2. **Módulo 3**: Sistema de verificación de transacciones y Merkle proofs
3. **Módulo 4**: API REST con Node.js

---

## 📞 Comandos Útiles de Referencia

```bash
# Iniciar todo el proyecto (frontend + backend)
npm run dev

# Iniciar solo backend
npm run dev:backend

# Iniciar solo frontend
npm run dev:frontend

# Ver logs de Docker
docker compose logs -f

# Detener Docker
npm run docker:down

# Limpiar todo y empezar de nuevo
docker compose down -v
rm -rf node_modules backend/node_modules frontend/node_modules
npm install
```

---

**Fecha de creación:** 2024-11-22  
**Proyecto:** Solana Beacon (solanabeacon.com)  
**Módulo:** 1 - Configuración del Proyecto y Dependencias
