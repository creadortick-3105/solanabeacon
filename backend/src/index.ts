/**
 * Backend Entry Point
 * 
 * Starts the Solana Beacon API server
 */

import { APIServer } from './api/server';
import { logger } from './utils/logger';

async function main() {
    try {
        logger.info('Starting Solana Beacon API...');

        const server = new APIServer();
        await server.start();
    } catch (error) {
        logger.error('Fatal error starting server', { error });
        process.exit(1);
    }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    logger.error('Uncaught exception', { error });
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled rejection', { reason, promise });
    process.exit(1);
});

// Start the server
main();
