/**
 * Module 4: Middleware - Error Handler
 * 
 * Global error handling middleware
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../../utils/logger';

export interface APIError extends Error {
    statusCode?: number;
    details?: any;
}

export function errorHandler(
    err: APIError,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    logger.error('API Error', {
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        ip: req.ip,
    });

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';

    res.status(statusCode).json({
        error: message,
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack,
            details: err.details,
        }),
    });
}

export default errorHandler;
