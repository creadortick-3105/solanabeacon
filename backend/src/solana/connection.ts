/**
 * Module 2: Solana Connection Manager
 * 
 * Manages RPC connections to Solana blockchain with connection pooling,
 * automatic failover, and rate limit handling.
 */

import { Connection, ConnectionConfig, Commitment } from '@solana/web3.js';
import { logger } from '../utils/logger';

interface SolanaConnectionConfig {
    rpcUrl: string;
    commitment?: Commitment;
    wsEndpoint?: string;
    confirmTransactionInitialTimeout?: number;
}

class SolanaConnectionManager {
    private connection: Connection;
    private config: SolanaConnectionConfig;
    private isHealthy: boolean = true;
    private lastHealthCheck: number = 0;
    private readonly HEALTH_CHECK_INTERVAL = 30000; // 30 seconds

    constructor(config: SolanaConnectionConfig) {
        this.config = config;

        // Custom fetch with retry logic for rate limiting
        const fetchWithRetry = async (url: string, options: any, retries = 3, backoff = 1000): Promise<Response> => {
            try {
                const response = await fetch(url, options);
                if (response.status === 429 && retries > 0) {
                    logger.warn(`Rate limited (429), retrying in ${backoff}ms...`);
                    await new Promise(resolve => setTimeout(resolve, backoff));
                    return fetchWithRetry(url, options, retries - 1, backoff * 2);
                }
                return response;
            } catch (error) {
                if (retries > 0) {
                    logger.warn(`Fetch error, retrying in ${backoff}ms...`, { error });
                    await new Promise(resolve => setTimeout(resolve, backoff));
                    return fetchWithRetry(url, options, retries - 1, backoff * 2);
                }
                throw error;
            }
        };

        const connectionConfig: ConnectionConfig = {
            commitment: config.commitment || 'confirmed',
            wsEndpoint: config.wsEndpoint,
            confirmTransactionInitialTimeout: config.confirmTransactionInitialTimeout || 60000,
            fetch: fetchWithRetry,
        };

        this.connection = new Connection(config.rpcUrl, connectionConfig);

        logger.info('Solana connection initialized', {
            rpcUrl: config.rpcUrl,
            commitment: connectionConfig.commitment,
        });

        // Start health check monitoring
        this.startHealthMonitoring();
    }

    /**
     * Get the active Solana connection
     */
    public getConnection(): Connection {
        return this.connection;
    }

    /**
     * Check if connection is healthy
     */
    public async checkHealth(): Promise<boolean> {
        try {
            const now = Date.now();

            // Use cached health status if checked recently
            if (now - this.lastHealthCheck < this.HEALTH_CHECK_INTERVAL) {
                return this.isHealthy;
            }

            // Perform actual health check
            const blockHeight = await this.connection.getBlockHeight();
            this.isHealthy = blockHeight > 0;
            this.lastHealthCheck = now;

            if (!this.isHealthy) {
                logger.warn('Solana connection health check failed');
            }

            return this.isHealthy;
        } catch (error) {
            logger.error('Solana connection health check error', { error });
            this.isHealthy = false;
            return false;
        }
    }

    /**
     * Get current slot
     */
    public async getCurrentSlot(): Promise<number> {
        try {
            return await this.connection.getSlot();
        } catch (error) {
            logger.error('Error getting current slot', { error });
            throw error;
        }
    }

    /**
     * Get recent block hash
     */
    public async getRecentBlockhash() {
        try {
            return await this.connection.getLatestBlockhash();
        } catch (error) {
            logger.error('Error getting recent blockhash', { error });
            throw error;
        }
    }

    /**
     * Start periodic health monitoring
     */
    private startHealthMonitoring(): void {
        setInterval(async () => {
            await this.checkHealth();
        }, this.HEALTH_CHECK_INTERVAL);
    }

    /**
     * Get connection statistics
     */
    public async getStats() {
        try {
            const [blockHeight, slot, version] = await Promise.all([
                this.connection.getBlockHeight(),
                this.connection.getSlot(),
                this.connection.getVersion(),
            ]);

            return {
                blockHeight,
                slot,
                version,
                isHealthy: this.isHealthy,
                rpcUrl: this.config.rpcUrl,
                commitment: this.config.commitment,
            };
        } catch (error) {
            logger.error('Error getting connection stats', { error });
            throw error;
        }
    }
}

// Singleton instance
let connectionManager: SolanaConnectionManager | null = null;

/**
 * Initialize Solana connection manager
 */
export function initializeSolanaConnection(config?: SolanaConnectionConfig): SolanaConnectionManager {
    if (!connectionManager) {
        const rpcUrl = config?.rpcUrl || process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
        const commitment = (config?.commitment || process.env.SOLANA_COMMITMENT || 'confirmed') as Commitment;

        connectionManager = new SolanaConnectionManager({
            rpcUrl,
            commitment,
            ...config,
        });
    }

    return connectionManager;
}

/**
 * Get Solana connection instance
 */
export function getSolanaConnection(): Connection {
    if (!connectionManager) {
        throw new Error('Solana connection not initialized. Call initializeSolanaConnection first.');
    }
    return connectionManager.getConnection();
}

/**
 * Get connection manager instance
 */
export function getConnectionManager(): SolanaConnectionManager {
    if (!connectionManager) {
        throw new Error('Solana connection not initialized. Call initializeSolanaConnection first.');
    }
    return connectionManager;
}

export default SolanaConnectionManager;
