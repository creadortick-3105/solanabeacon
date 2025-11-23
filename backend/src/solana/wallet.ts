/**
 * Module 2: Solana Wallet Manager
 * 
 * Manages the Phantom wallet integration for receiving payments
 * and signing transactions.
 */

import { Keypair, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js';
import bs58 from 'bs58';
import { getSolanaConnection } from './connection';
import { logger } from '../utils/logger';

export class WalletManager {
    private keypair: Keypair | null = null;
    private publicKey: PublicKey;

    constructor(publicKeyString?: string, privateKeyString?: string) {
        // Initialize with public key
        const pubKeyStr = publicKeyString || process.env.SOLANA_WALLET_ADDRESS;
        if (!pubKeyStr) {
            throw new Error('Solana wallet address not configured');
        }

        this.publicKey = new PublicKey(pubKeyStr);

        // Initialize keypair if private key is provided
        if (privateKeyString || process.env.SOLANA_WALLET_PRIVATE_KEY) {
            try {
                const privateKey = privateKeyString || process.env.SOLANA_WALLET_PRIVATE_KEY!;
                const decoded = bs58.decode(privateKey);
                this.keypair = Keypair.fromSecretKey(decoded);

                // Verify that the keypair matches the public key
                if (!this.keypair.publicKey.equals(this.publicKey)) {
                    logger.warn('Private key does not match configured public key');
                    this.keypair = null;
                } else {
                    logger.info('Wallet initialized with signing capability', {
                        publicKey: this.publicKey.toBase58(),
                    });
                }
            } catch (error) {
                logger.error('Failed to initialize wallet keypair', { error });
                this.keypair = null;
            }
        } else {
            logger.info('Wallet initialized in read-only mode', {
                publicKey: this.publicKey.toBase58(),
            });
        }
    }

    /**
     * Get wallet public key
     */
    public getPublicKey(): PublicKey {
        return this.publicKey;
    }

    /**
     * Get wallet address as string
     */
    public getAddress(): string {
        return this.publicKey.toBase58();
    }

    /**
     * Check if wallet can sign transactions
     */
    public canSign(): boolean {
        return this.keypair !== null;
    }

    /**
     * Get wallet balance in SOL
     */
    public async getBalance(): Promise<number> {
        try {
            const connection = getSolanaConnection();
            const balance = await connection.getBalance(this.publicKey);
            return balance / LAMPORTS_PER_SOL;
        } catch (error) {
            logger.error('Error getting wallet balance', { error });
            throw error;
        }
    }

    /**
     * Get wallet balance in lamports
     */
    public async getBalanceLamports(): Promise<number> {
        try {
            const connection = getSolanaConnection();
            return await connection.getBalance(this.publicKey);
        } catch (error) {
            logger.error('Error getting wallet balance', { error });
            throw error;
        }
    }

    /**
     * Sign a transaction
     */
    public signTransaction(transaction: Transaction): Transaction {
        if (!this.keypair) {
            throw new Error('Wallet does not have signing capability. Private key not configured.');
        }

        transaction.sign(this.keypair);
        return transaction;
    }

    /**
     * Create a transfer transaction
     */
    public async createTransfer(
        toPubkey: PublicKey,
        amountLamports: number
    ): Promise<Transaction> {
        if (!this.keypair) {
            throw new Error('Wallet does not have signing capability');
        }

        const connection = getSolanaConnection();
        const transaction = new Transaction();

        // Add transfer instruction
        transaction.add(
            SystemProgram.transfer({
                fromPubkey: this.publicKey,
                toPubkey,
                lamports: amountLamports,
            })
        );

        // Get recent blockhash
        const { blockhash } = await connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = this.publicKey;

        return transaction;
    }

    /**
     * Send SOL to another address
     */
    public async sendSol(toAddress: string, amountSol: number): Promise<string> {
        if (!this.keypair) {
            throw new Error('Wallet does not have signing capability');
        }

        try {
            const connection = getSolanaConnection();
            const toPubkey = new PublicKey(toAddress);
            const amountLamports = Math.floor(amountSol * LAMPORTS_PER_SOL);

            // Create and sign transaction
            const transaction = await this.createTransfer(toPubkey, amountLamports);
            this.signTransaction(transaction);

            // Send transaction
            const signature = await connection.sendRawTransaction(transaction.serialize());

            logger.info('SOL transfer sent', {
                signature,
                to: toAddress,
                amount: amountSol,
            });

            // Confirm transaction
            await connection.confirmTransaction(signature);

            return signature;
        } catch (error) {
            logger.error('Error sending SOL', { error, toAddress, amountSol });
            throw error;
        }
    }

    /**
     * Get recent transactions for this wallet
     */
    public async getRecentTransactions(limit: number = 10) {
        try {
            const connection = getSolanaConnection();
            const signatures = await connection.getSignaturesForAddress(
                this.publicKey,
                { limit }
            );

            return signatures;
        } catch (error) {
            logger.error('Error getting recent transactions', { error });
            throw error;
        }
    }

    /**
     * Verify a payment was received
     */
    public async verifyPaymentReceived(
        signature: string,
        expectedAmount: number
    ): Promise<boolean> {
        try {
            const connection = getSolanaConnection();
            const transaction = await connection.getTransaction(signature, {
                maxSupportedTransactionVersion: 0,
            });

            if (!transaction) {
                return false;
            }

            // Check if transaction was successful
            if (transaction.meta?.err) {
                return false;
            }

            // Verify amount received
            const postBalance = transaction.meta?.postBalances[1] || 0;
            const preBalance = transaction.meta?.preBalances[1] || 0;
            const amountReceived = postBalance - preBalance;

            return amountReceived >= expectedAmount;
        } catch (error) {
            logger.error('Error verifying payment', { error, signature });
            return false;
        }
    }
}

// Singleton instance
let walletManager: WalletManager | null = null;

/**
 * Initialize wallet manager
 */
export function initializeWallet(publicKey?: string, privateKey?: string): WalletManager {
    if (!walletManager) {
        walletManager = new WalletManager(publicKey, privateKey);
    }
    return walletManager;
}

/**
 * Get wallet manager instance
 */
export function getWallet(): WalletManager {
    if (!walletManager) {
        throw new Error('Wallet not initialized. Call initializeWallet first.');
    }
    return walletManager;
}

export default WalletManager;
