import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { logger } from '../../utils/logger';
import { getWallet } from '../../solana/wallet';
import { PublicKey } from '@solana/web3.js';

const router = Router();

/**
 * POST /api/payment/stripe
 * Create Stripe checkout session (placeholder)
 */
router.post(
    '/stripe',
    [
        body('signature').isString().withMessage('Transaction signature required'),
        body('email').isEmail().optional(),
    ],
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const { signature, email } = req.body;
        // TODO: integrate real Stripe checkout creation
        return res.json({
            success: true,
            message: 'Stripe payment endpoint - implementation pending',
            signature,
        });
    }
);

/**
 * POST /api/payment/solana
 * Generate a Solana Pay URL for the client to complete payment.
 */
router.post(
    '/solana',
    [
        body('signature').isString().withMessage('Transaction signature required'),
        body('amount')
            .optional()
            .isNumeric()
            .withMessage('Amount must be a number'),
    ],
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const { signature, amount } = req.body;
        try {
            const wallet = getWallet();
            if (!wallet.canSign()) {
                return res.status(400).json({ error: 'Wallet does not have signing capability' });
            }
            const lamports = amount ? Math.floor(Number(amount) * 1e9) : 5000000; // default 0.005 SOL
            const recipient = new PublicKey(wallet.getAddress());
            const transaction = await wallet.createTransfer(recipient, lamports);
            wallet.signTransaction(transaction);
            // Build Solana Pay URL (reference = signature)
            const url = `solana:${wallet.getAddress()}?amount=${lamports / 1e9}&reference=${signature}&label=Solana%20Beacon&message=Verification%20Payment`;
            return res.json({ success: true, url, signature, amount: lamports / 1e9 });
        } catch (error) {
            logger.error('Error creating Solana Pay transaction', { error });
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * POST /api/payment/webhook
 * Stripe webhook handler (placeholder)
 */
router.post('/webhook', async (req: Request, res: Response) => {
    try {
        logger.info('Webhook received');
        return res.json({ received: true });
    } catch (error) {
        logger.error('Error handling webhook', { error });
        return res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
