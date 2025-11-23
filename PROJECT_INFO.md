# 📋 Información del Proyecto Solana Beacon

**Documento para enviar a:** solanabeacon2.0@gmail.com

---

## 📊 Información General

**Nombre del Proyecto:** Solana Beacon  
**Descripción:** Plataforma de verificación de transacciones de Solana con pruebas criptográficas Merkle  
**Versión:** 1.0.0  
**Fecha de Creación:** Noviembre 2024  
**Licencia:** MIT

---

## 👤 Información del Propietario

**Usuario GitHub:** creadortick-3105  
**Email de Contacto:** solanabeacon2.0@gmail.com  
**Repositorio GitHub:** https://github.com/creadortick-3105/solanabeacon

---

## 🏗️ Arquitectura del Proyecto

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Lenguaje:** TypeScript
- **Estilos:** TailwindCSS + CSS Modules
- **UI Components:** Lucide React Icons
- **Estado:** React Hooks
- **Puerto:** 3002

### Backend
- **Runtime:** Node.js 20+
- **Framework:** Express.js
- **Lenguaje:** TypeScript
- **API:** RESTful
- **Puerto:** 3001

### Blockchain
- **Red:** Solana Mainnet Beta
- **SDK:** @solana/web3.js
- **Funcionalidades:**
  - Verificación de transacciones
  - Generación de pruebas Merkle
  - Validación criptográfica

### Base de Datos
- **Primary:** PostgreSQL 16
- **Cache:** Redis 7
- **ORM:** Prisma (configurado)

### Infraestructura
- **Containerización:** Docker + Docker Compose
- **Reverse Proxy:** Nginx
- **SSL:** Let's Encrypt (Certbot)
- **Process Manager:** PM2
- **Hosting:** Linode (recomendado)

---

## 📁 Estructura del Proyecto

```
solanabeacon/
├── frontend/                 # Aplicación Next.js
│   ├── app/                 # App Router
│   │   ├── page.tsx        # Página principal
│   │   ├── verify/         # Verificación de transacciones
│   │   ├── premium/        # Página premium
│   │   ├── api-docs/       # Documentación API
│   │   └── register/       # Registro de usuarios
│   ├── components/         # Componentes reutilizables
│   ├── lib/               # Utilidades y API client
│   └── public/            # Assets estáticos
│
├── backend/                # API Express
│   ├── src/
│   │   ├── api/           # Rutas y controladores
│   │   │   ├── routes/    # Endpoints
│   │   │   └── server.ts  # Configuración Express
│   │   ├── solana/        # Integración Solana
│   │   │   ├── connection.ts
│   │   │   ├── transaction-verifier.ts
│   │   │   ├── merkle-proof.ts
│   │   │   └── proof-validator.ts
│   │   ├── pdf/           # Generación de PDFs
│   │   │   └── generator.ts
│   │   ├── utils/         # Utilidades
│   │   │   └── logger.ts
│   │   └── index.ts       # Entry point
│   └── database/          # Scripts SQL
│
├── docker-compose.yml     # Servicios Docker
├── .env.example          # Variables de entorno
├── package.json          # Dependencias raíz
├── LICENSE              # Licencia MIT
└── README.md           # Documentación principal
```

---

## 🔑 Funcionalidades Principales

### 1. Verificación de Transacciones
- Búsqueda por signature de Solana
- Verificación de estado (confirmado/finalizado)
- Detalles completos de la transacción
- Historial de confirmaciones

### 2. Pruebas Criptográficas Merkle
- Generación automática de Merkle proofs
- Validación de integridad
- Verificación contra blockchain en tiempo real
- Profundidad y path del árbol Merkle

### 3. Certificados PDF
- **Básico (Gratis):**
  - Información de transacción
  - Estado de verificación
  - Prueba Merkle
  - Código QR de verificación

- **Premium ($0.50-$2.00):**
  - Todo lo del básico
  - Firma digital X.509
  - Timestamp RFC 3161
  - Análisis AI de riesgos
  - Soporte prioritario

### 4. Sistema de Pagos
- **Solana Pay:** Pagos nativos en SOL
- Integración con wallets Solana
- Procesamiento automático

### 5. API RESTful
- Endpoints documentados
- Rate limiting (100 req/min)
- CORS configurado
- Validación de inputs
- Manejo de errores robusto

---

## 🔐 Seguridad

- **HTTPS:** Certificados SSL/TLS
- **Helmet.js:** Headers de seguridad
- **CORS:** Configuración restrictiva
- **Rate Limiting:** Protección contra abuso
- **Input Validation:** express-validator
- **Environment Variables:** Secrets protegidos
- **JWT:** Autenticación (preparado)

---

## 📊 Dependencias Principales

### Frontend
```json
{
  "next": "^14.0.0",
  "react": "^18.2.0",
  "typescript": "^5.3.3",
  "tailwindcss": "^3.4.0",
  "lucide-react": "^0.294.0",
  "axios": "^1.6.2"
}
```

### Backend
```json
{
  "@solana/web3.js": "^1.87.6",
  "express": "^4.18.2",
  "typescript": "^5.3.3",
  "winston": "^3.11.0",
  "pdfkit": "^0.14.0",
  "qrcode": "^1.5.3",
  "helmet": "^7.1.0",
  "cors": "^2.8.5",
  "express-validator": "^7.0.1"
}
```

---

## 🌐 URLs del Proyecto

### Desarrollo
- **Frontend:** http://localhost:3002
- **Backend API:** http://localhost:3001
- **PostgreSQL:** localhost:5432
- **Redis:** localhost:6379
- **pgAdmin:** http://localhost:5050

### Producción (Configurar con tu dominio)
- **Frontend:** https://tudominio.com
- **API:** https://tudominio.com/api

---

## 📝 Variables de Entorno Requeridas

```env
# Node
NODE_ENV=production

# Server
PORT=3001
FRONTEND_URL=https://tudominio.com

# Solana
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
SOLANA_NETWORK=mainnet-beta
SOLANA_COMMITMENT=confirmed

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/solanabeacon
DB_HOST=localhost
DB_PORT=5432
DB_NAME=solanabeacon
DB_USER=solanabeacon
DB_PASSWORD=CAMBIAR_EN_PRODUCCION

# Redis
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379

# Security
JWT_SECRET=GENERAR_SECRET_ALEATORIO
SESSION_SECRET=GENERAR_SECRET_ALEATORIO

# Payments (Opcional)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...

# Logging
LOG_LEVEL=info
```

---

## 🚀 Comandos Importantes

### Desarrollo
```bash
npm run dev              # Iniciar todo (frontend + backend)
npm run dev:frontend     # Solo frontend
npm run dev:backend      # Solo backend
```

### Producción
```bash
npm run build           # Build completo
npm run build:frontend  # Build frontend
npm run build:backend   # Build backend
```

### Docker
```bash
npm run docker:up       # Iniciar servicios
npm run docker:down     # Detener servicios
```

### Testing (Preparado)
```bash
npm run test           # Todos los tests
npm run test:unit      # Tests unitarios
npm run test:integration  # Tests de integración
```

---

## 📦 Proceso de Deployment

1. **Preparación:**
   - Servidor Linode con Ubuntu 22.04
   - Dominio configurado
   - DNS apuntando al servidor

2. **Instalación:**
   - Node.js 20+
   - Docker y Docker Compose
   - Nginx
   - PM2

3. **Configuración:**
   - Clonar repositorio
   - Configurar .env
   - Build del proyecto
   - Iniciar servicios Docker

4. **SSL:**
   - Certbot para Let's Encrypt
   - Configuración automática de Nginx

5. **Gestión:**
   - PM2 para process management
   - Logs centralizados
   - Monitoreo de salud

**Guía completa:** Ver `LINODE_DEPLOYMENT.md`

---

## 📄 Licencia

**Tipo:** MIT License  
**Copyright:** © 2024 Solana Beacon - creadortick-3105

**Permisos:**
✅ Uso comercial  
✅ Modificación  
✅ Distribución  
✅ Uso privado

**Condiciones:**
- Incluir aviso de copyright
- Incluir licencia MIT

**Limitaciones:**
- Sin garantía
- Sin responsabilidad

**Archivo completo:** Ver `LICENSE`

---

## 🔄 Estado del Proyecto

- ✅ Frontend completamente funcional
- ✅ Backend API operativo
- ✅ Verificación de transacciones Solana
- ✅ Generación de Merkle proofs
- ✅ Descarga de PDFs (básico)
- ✅ Sistema de pagos con Solana
- ✅ Documentación completa
- ⏳ Premium PDF (en desarrollo)
- ⏳ Análisis AI (placeholder)
- ⏳ Sistema de usuarios completo

---

## 📞 Soporte y Contacto

**Email Principal:** solanabeacon2.0@gmail.com  
**GitHub Issues:** https://github.com/creadortick-3105/solanabeacon/issues  
**Documentación:** Ver README.md y archivos .md del proyecto

---

## 📚 Documentación Adicional

- `README.md` - Documentación principal
- `DEPLOYMENT_GUIDE.md` - Guía de deployment general
- `LINODE_DEPLOYMENT.md` - Guía específica para Linode
- `GITHUB_SETUP.md` - Configuración de GitHub
- `LICENSE` - Licencia MIT completa

---

## 🎯 Próximos Pasos Recomendados

1. ✅ Subir código a GitHub (ver GITHUB_SETUP.md)
2. ✅ Configurar servidor Linode (ver LINODE_DEPLOYMENT.md)
3. ⏳ Configurar dominio personalizado
4. ⏳ Implementar sistema de usuarios completo
5. ⏳ Agregar análisis AI real
6. ⏳ Configurar monitoreo (Sentry, LogRocket)
7. ⏳ Implementar tests automatizados
8. ⏳ Configurar CI/CD con GitHub Actions

---

**Documento generado:** 23 de Noviembre, 2024  
**Para:** solanabeacon2.0@gmail.com  
**Proyecto:** Solana Beacon v1.0.0
