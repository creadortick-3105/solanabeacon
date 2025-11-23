/**
 * Module 4: Express API Server
 * 
 * Main Express server with middleware, routes, and error handling
 */

import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { initializeSolanaConnection } from '../solana/connection';
import { initializeWallet } from '../solana/wallet';
import { logger } from '../utils/logger';
import verificationRoutes from './routes/verification';
import paymentRoutes from './routes/payments';
import { authMiddleware } from './middleware/auth';
import { rateLimiter } from './middleware/rate-limit';
import { errorHandler } from './middleware/error-handler';

dotenv.config();

const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export class APIServer {
    private app: Express;
    private port: number;

    constructor(port?: number) {
        this.app = express();
        this.port = port || Number(PORT);
        this.setupMiddleware();
        this.setupRoutes();
        this.setupErrorHandling();
    }

    /**
     * Setup middleware
     */
    private setupMiddleware(): void {
        // Security
        this.app.use(helmet());

        // CORS
        this.app.use(cors({
            origin: FRONTEND_URL,
            credentials: true,
        }));

        // Body parsing
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));

        // Rate limiting
        this.app.use(rateLimiter);

        // Request logging
        this.app.use((req: Request, res: Response, next: NextFunction) => {
            logger.info('Incoming request', {
                method: req.method,
                path: req.path,
                ip: req.ip,
            });
            next();
        });
    }

    /**
     * Setup routes
     */
    private setupRoutes(): void {
        // Health check
        this.app.get('/health', async (req: Request, res: Response) => {
            try {
                const connection = await import('../solana/connection').then(m => m.getConnectionManager());
                const stats = await connection.getStats();

                res.json({
                    status: 'healthy',
                    timestamp: new Date().toISOString(),
                    solana: stats,
                });
            } catch (error) {
                res.status(503).json({
                    status: 'unhealthy',
                    error: error instanceof Error ? error.message : 'Unknown error',
                });
            }
        });

        // API routes
        this.app.use('/api/verify', verificationRoutes);
        this.app.use('/api/payment', paymentRoutes);

        // Protected routes (require API key)
        this.app.use('/api/protected', authMiddleware);

        // 404 handler
        this.app.use((req: Request, res: Response) => {
            res.status(404).json({
                error: 'Not found',
                path: req.path,
            });
        });
    }

    /**
     * Setup error handling
     */
    private setupErrorHandling(): void {
        this.app.use(errorHandler);
    }

    /**
     * Initialize Solana services
     */
    private async initializeServices(): Promise<void> {
        try {
            logger.info('Initializing Solana services...');

            // Initialize Solana connection
            initializeSolanaConnection();
            logger.info('Solana connection initialized');

            // Initialize wallet
            initializeWallet();
            logger.info('Wallet initialized');

            logger.info('All services initialized successfully');
        } catch (error) {
            logger.error('Failed to initialize services', { error });
            throw error;
        }
    }

    /**
     * Start the server
     */
    public async start(): Promise<void> {
        try {
            // Initialize services first
            await this.initializeServices();

            // Start listening
            this.app.listen(this.port, () => {
                logger.info(`🚀 Solana Beacon API server running on port ${this.port}`);
                logger.info(`📡 Frontend URL: ${FRONTEND_URL}`);
                logger.info(`🔗 Solana Network: ${process.env.SOLANA_NETWORK || 'mainnet-beta'}`);
                logger.info(`💼 Wallet: ${process.env.SOLANA_WALLET_ADDRESS}`);
            });
        } catch (error) {
            logger.error('Failed to start server', { error });
            process.exit(1);
        }
    }

    /**
     * Get Express app instance
     */
    public getApp(): Express {
        return this.app;
    }
}

export default APIServer;
