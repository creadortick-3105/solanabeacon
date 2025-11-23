/**
 * Module 4: Middleware - Authentication
 * 
 * API key authentication for external clients
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../../utils/logger';

const API_KEYS = process.env.API_KEYS?.split(',') || [];

export interface AuthRequest extends Request {
    apiKey?: string;
    clientId?: string;
}

/**
 * API Key authentication middleware
 */
export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
    try {
        const apiKey = req.header('X-API-Key') || req.query.apiKey as string;

        if (!apiKey) {
            res.status(401).json({
                error: 'Unauthorized',
                message: 'API key is required',
            });
            return;
        }

        if (!API_KEYS.includes(apiKey)) {
            logger.warn('Invalid API key attempt', {
                ip: req.ip,
                path: req.path,
            });

            res.status(403).json({
                error: 'Forbidden',
                message: 'Invalid API key',
            });
            return;
        }

        // Attach API key to request
        req.apiKey = apiKey;
        req.clientId = `client_${API_KEYS.indexOf(apiKey)}`;

        logger.info('API request authenticated', {
            clientId: req.clientId,
            path: req.path,
        });

        next();
    } catch (error) {
        logger.error('Error in auth middleware', { error });
        res.status(500).json({
            error: 'Internal server error',
        });
    }
}

/**
 * Optional authentication (doesn't block if no key provided)
 */
export function optionalAuth(req: AuthRequest, res: Response, next: NextFunction): void {
    const apiKey = req.header('X-API-Key') || req.query.apiKey as string;

    if (apiKey && API_KEYS.includes(apiKey)) {
        req.apiKey = apiKey;
        req.clientId = `client_${API_KEYS.indexOf(apiKey)}`;
    }

    next();
}

export default authMiddleware;
