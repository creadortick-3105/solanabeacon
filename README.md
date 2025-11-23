# 🔐 Solana Beacon - Integrity Scanner

<div align="center">

![Solana Beacon Logo](https://img.shields.io/badge/Solana-Beacon-9945FF?style=for-the-badge&logo=solana&logoColor=white)

**Professional blockchain transaction verification with cryptographic Merkle proofs**

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Solana](https://img.shields.io/badge/Solana-9945FF?style=flat&logo=solana&logoColor=white)](https://solana.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[🌐 Live Demo](https://solanabeacon.com) • [📖 Documentation](./docs) • [🚀 API Docs](./docs/API.md)

</div>

---

## 🎯 Overview

**Solana Beacon** is an automated platform that verifies the cryptographic integrity of Solana blockchain transactions using Merkle proofs. It combines AI-powered analysis, professional PDF certificate generation, and a dual payment system (Stripe + Solana Pay).

### ✨ Key Features

- ✅ **Transaction Verification**: Verify any Solana transaction with cryptographic Merkle proofs
- 🤖 **AI Agents**: Automated analysis, risk detection, and report generation
- 📄 **PDF Certificates**: Downloadable verification reports with optional digital signatures
- 💳 **Dual Payments**: Accept payments via Stripe or Solana Pay
- 🔐 **Secure API**: REST API for external client integration
- ⚡ **High Performance**: Serverless architecture with caching

---

## 🏗️ Architecture

This project is organized into **10 modular components**:

```
solanabeacon/
├── frontend/          # Next.js 14 + TypeScript + TailwindCSS
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── solana/    # Modules 2-3: Solana integration & Merkle proofs
│   │   ├── api/       # Module 4: REST API routes
│   │   ├── ai/        # Module 5: AI agents (LangChain + OpenAI)
│   │   ├── pdf/       # Module 6: PDF generation & signing
│   │   └── payments/  # Module 8: Stripe + Solana Pay
│   ├── tests/         # Module 10: Unit & integration tests
│   └── database/      # PostgreSQL schemas
├── docs/              # Module 10: Documentation
└── scripts/           # Module 9: Deployment scripts
```

### Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, TypeScript, TailwindCSS |
| **Backend** | Node.js, Express, TypeScript |
| **Blockchain** | @solana/web3.js, Anchor Framework |
| **Database** | PostgreSQL, Redis |
| **AI** | LangChain, OpenAI GPT-4 |
| **Payments** | Stripe, Solana Pay |
| **PDF** | PDFKit, node-forge (digital signatures) |
| **Hosting** | Vercel (frontend), Railway (backend) |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- Docker and Docker Compose (for local development)
- Solana wallet with private key
- API keys: OpenAI, Stripe (optional)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/solanabeacon.git
cd solanabeacon
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start local databases**
```bash
npm run docker:up
```

5. **Run development servers**
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- pgAdmin: http://localhost:5050

---

## 📦 Module Breakdown

### Module 1: Project Configuration ✅
- Monorepo setup with workspaces
- Environment variables
- Docker Compose for local development

### Module 2: Solana Integration
- RPC connection management
- Phantom wallet integration (`Ez7oYZRs7BEjLAY2UeQ4MrC8eFTytRvMriTCcXfEnscS`)
- Transaction verification

### Module 3: Merkle Proof System
- Cryptographic proof generation
- Proof validation
- Hash tree construction

### Module 4: REST API
- Express server with TypeScript
- Authentication & rate limiting
- CORS configuration

### Module 5: AI Agents
- Transaction analysis agent
- Report generation agent
- Monitoring & alerts agent

### Module 6: PDF Generation
- Professional certificate templates
- Digital signatures (X.509)
- RFC 3161 timestamps

### Module 7: Next.js Frontend
- Landing page
- Transaction verifier interface
- Merkle proof visualizer
- Premium upgrade flow

### Module 8: Payment System
- Stripe integration
- Solana Pay integration
- Webhook handlers

### Module 9: Deployment
- Vercel configuration
- Railway setup
- CI/CD pipeline

### Module 10: Testing & Documentation
- Unit tests
- Integration tests
- API documentation
- Architecture diagrams

---

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev              # Start both frontend and backend
npm run dev:frontend     # Start only frontend
npm run dev:backend      # Start only backend

# Building
npm run build            # Build all workspaces
npm run build:frontend   # Build frontend only
npm run build:backend    # Build backend only

# Testing
npm run test             # Run all tests
npm run test:unit        # Run unit tests
npm run test:integration # Run integration tests
npm run test:e2e         # Run end-to-end tests

# Code Quality
npm run lint             # Lint all workspaces
npm run type-check       # TypeScript type checking

# Database
npm run docker:up        # Start PostgreSQL + Redis
npm run docker:down      # Stop databases

# Deployment
npm run deploy           # Deploy to production
```

---

## 🌐 API Usage

### Verify a Transaction

```bash
POST /api/verify
Content-Type: application/json
X-API-Key: your_api_key

{
  "signature": "5wHu1qwD7q5Z8H2V3K9..."
}
```

### Download Merkle Proof

```bash
GET /api/proof/:signature
X-API-Key: your_api_key
```

See [API Documentation](./docs/API.md) for complete reference.

---

## 💰 Pricing

| Plan | Price | Features |
|------|-------|----------|
| **Free** | $0 | Basic verification, PDF download |
| **Premium** | $0.50 - $2.00 | Digitally signed PDF, timestamp, AI analysis |

---

## 🔐 Security

- ✅ Private keys stored in environment variables only
- ✅ API key authentication for external clients
- ✅ Rate limiting to prevent abuse
- ✅ HTTPS enforced in production
- ✅ Input validation and sanitization
- ✅ Regular dependency audits

---

## 📊 Performance

- ⚡ Response time: <500ms average
- 🚀 Handles 100+ requests/minute
- 💾 Redis caching for frequent queries
- 📈 Lighthouse score: 90+

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](./CONTRIBUTING.md) first.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Solana Foundation](https://solana.com/)
- [Anchor Framework](https://www.anchor-lang.com/)
- [Next.js Team](https://nextjs.org/)
- [OpenAI](https://openai.com/)

---

<div align="center">

**Built with ❤️ by the Solana Beacon Team**

[Website](https://solanabeacon.com) • [Twitter](https://twitter.com/solanabeacon) • [Discord](https://discord.gg/solanabeacon)

</div>
