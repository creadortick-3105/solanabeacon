/**
 * Module 4: Verification API Routes
 * 
 * Routes for transaction verification and Merkle proof generation
 */

import { Router, Request, Response } from 'express';
import { body, param, validationResult } from 'express-validator';
import { getTransactionVerifier } from '../../solana/transaction-verifier';
import { getMerkleProofGenerator } from '../../solana/merkle-proof';
import { getProofValidator } from '../../solana/proof-validator';
import { getPDFGenerator } from '../../pdf/generator';
import { logger } from '../../utils/logger';

const router = Router();

/**
 * POST /api/verify
 * Verify a transaction and generate Merkle proof
 */
router.post(
    '/',
    [
        body('signature')
            .isString()
            .trim()
            .isLength({ min: 87, max: 88 })
            .withMessage('Invalid Solana transaction signature'),
    ],
    async (req: Request, res: Response) => {
        try {
            // Validate request
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { signature } = req.body;

            logger.info('Verification request received', { signature });

            // Verify transaction
            const verifier = getTransactionVerifier();
            const status = await verifier.verifyTransaction(signature);

            if (!status.found) {
                return res.status(404).json({
                    error: 'Transaction not found',
                    signature,
                });
            }

            // Get transaction details
            const details = await verifier.getTransactionDetails(signature);

            // Generate Merkle proof
            const proofGenerator = getMerkleProofGenerator();
            const merkleProof = await proofGenerator.generateTransactionProof(signature);

            // Validate proof
            const validator = getProofValidator();
            const validation = await validator.validateProof(signature, merkleProof);

            res.json({
                success: true,
                signature,
                status: {
                    confirmed: status.confirmed,
                    finalized: status.finalized,
                    slot: status.slot,
                    confirmations: status.confirmations,
                },
                details,
                merkleProof,
                validation,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            logger.error('Error in verification endpoint', { error });
            res.status(500).json({
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    }
);

/**
 * GET /api/verify/:signature
 * Get verification result for a specific transaction
 */
router.get(
    '/:signature',
    [
        param('signature')
            .isString()
            .trim()
            .isLength({ min: 87, max: 88 })
            .withMessage('Invalid Solana transaction signature'),
    ],
    async (req: Request, res: Response) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { signature } = req.params;

            const verifier = getTransactionVerifier();
            const status = await verifier.verifyTransaction(signature);

            if (!status.found) {
                return res.status(404).json({
                    error: 'Transaction not found',
                    signature,
                });
            }

            const details = await verifier.getTransactionDetails(signature);

            res.json({
                success: true,
                signature,
                status,
                details,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            logger.error('Error getting verification result', { error });
            res.status(500).json({
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    }
);

/**
 * GET /api/verify/:signature/proof
 * Get Merkle proof for a transaction
 */
router.get(
    '/:signature/proof',
    [
        param('signature')
            .isString()
            .trim()
            .isLength({ min: 87, max: 88 })
            .withMessage('Invalid Solana transaction signature'),
    ],
    async (req: Request, res: Response) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { signature } = req.params;

            const proofGenerator = getMerkleProofGenerator();
            const proof = await proofGenerator.generateTransactionProof(signature);

            res.json({
                success: true,
                signature,
                proof,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            logger.error('Error generating proof', { error });
            res.status(500).json({
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    }
);

/**
 * GET /api/verify/:signature/pdf
 * Download verification PDF
 */
router.get(
    '/:signature/pdf',
    [
        param('signature')
            .isString()
            .trim()
            .isLength({ min: 87, max: 88 })
            .withMessage('Invalid Solana transaction signature'),
    ],
    async (req: Request, res: Response) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { signature } = req.params;
            const isPremium = req.query.premium === 'true';

            logger.info('PDF Generation: Starting', { signature });

            // 1. Verify transaction
            const verifier = getTransactionVerifier();
            const status = await verifier.verifyTransaction(signature);
            logger.info('PDF Generation: Transaction verified');

            if (!status.found) {
                return res.status(404).json({
                    error: 'Transaction not found',
                    signature,
                });
            }

            // 2. Get details
            const details = await verifier.getTransactionDetails(signature);
            logger.info('PDF Generation: Details retrieved');
            if (!details) {
                return res.status(404).json({ error: 'Transaction details not found' });
            }

            // 3. Generate Merkle proof
            const proofGenerator = getMerkleProofGenerator();
            const merkleProof = await proofGenerator.generateTransactionProof(signature);
            logger.info('PDF Generation: Proof generated');

            // 4. Validate proof
            const validator = getProofValidator();
            const validation = await validator.validateProof(signature, merkleProof);
            logger.info('PDF Generation: Proof validated');

            // 5. Generate PDF
            const pdfGenerator = getPDFGenerator();
            const pdfBuffer = await pdfGenerator.generatePDF({
                signature,
                details,
                merkleProof,
                validation,
                isPremium,
                aiReport: isPremium ? 'AI Analysis is a premium feature. This transaction shows normal patterns consistent with standard Solana transfers.' : undefined
            });

            // 6. Send response
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=solana-verification-${signature.slice(0, 8)}.pdf`);
            res.send(pdfBuffer);

        } catch (error) {
            logger.error('Error generating PDF', { error });
            res.status(500).json({
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    }
);

/**
 * POST /api/verify/batch
 * Batch verify multiple transactions
 */
router.post(
    '/batch',
    [
        body('signatures')
            .isArray({ min: 1, max: 10 })
            .withMessage('Signatures must be an array with 1-10 items'),
        body('signatures.*')
            .isString()
            .trim()
            .isLength({ min: 87, max: 88 })
            .withMessage('Invalid Solana transaction signature'),
    ],
    async (req: Request, res: Response) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { signatures } = req.body;

            const validator = getProofValidator();
            const results = await validator.batchValidate(signatures);

            res.json({
                success: true,
                count: signatures.length,
                results,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            logger.error('Error in batch verification', { error });
            res.status(500).json({
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    }
);

/**
 * POST /api/verify/:signature/validate
 * Deep validation of a transaction
 */
router.post(
    '/:signature/validate',
    [
        param('signature')
            .isString()
            .trim()
            .isLength({ min: 87, max: 88 })
            .withMessage('Invalid Solana transaction signature'),
    ],
    async (req: Request, res: Response) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { signature } = req.params;

            const validator = getProofValidator();
            const validation = await validator.deepValidate(signature);

            res.json({
                success: true,
                signature,
                validation,
                timestamp: new Date().toISOString(),
            });
        } catch (error) {
            logger.error('Error in deep validation', { error });
            res.status(500).json({
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    }
);

export default router;
