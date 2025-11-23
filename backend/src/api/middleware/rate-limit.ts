/**
 * Module 4: Middleware - Rate Limiting
 * 
 * Rate limiting to prevent API abuse
 */

import rateLimit from 'express-rate-limit';
import { logger } from '../../utils/logger';

const MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_MAX || '100', 10);
const WINDOW_MS = 60 * 1000; // 1 minute

export const rateLimiter = rateLimit({
    windowMs: WINDOW_MS,
    max: MAX_REQUESTS,
    message: {
        error: 'Too many requests',
        message: `You have exceeded the ${MAX_REQUESTS} requests in 1 minute limit`,
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn('Rate limit exceeded', {
            ip: req.ip,
            path: req.path,
        });

        res.status(429).json({
            error: 'Too many requests',
            message: `You have exceeded the ${MAX_REQUESTS} requests in 1 minute limit`,
            retryAfter: Math.ceil(WINDOW_MS / 1000),
        });
    },
});

export default rateLimiter;
