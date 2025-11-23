/**
 * Module 2: Transaction Verifier
 * 
 * Verifies Solana transactions and retrieves detailed information
 * about transaction status, confirmations, and metadata.
 */

import { PublicKey, ParsedTransactionWithMeta, ConfirmedSignatureInfo } from '@solana/web3.js';
import { getSolanaConnection } from './connection';
import { logger } from '../utils/logger';

export interface TransactionStatus {
    signature: string;
    found: boolean;
    confirmed: boolean;
    finalized: boolean;
    slot?: number;
    blockTime?: number;
    confirmations?: number;
    err?: any;
}

export interface TransactionDetails {
    signature: string;
    slot: number;
    blockTime: number | null;
    confirmations: number;
    status: 'success' | 'failed';
    fee: number;
    from: string[];
    to: string[];
    amount: number;
    type: string;
    memo?: string;
    raw: ParsedTransactionWithMeta;
}

export class TransactionVerifier {
    /**
     * Verify if a transaction exists and get its status
     */
    public async verifyTransaction(signature: string): Promise<TransactionStatus> {
        try {
            const connection = getSolanaConnection();

            // Get transaction status
            const status = await connection.getSignatureStatus(signature, {
                searchTransactionHistory: true,
            });

            if (!status || !status.value) {
                return {
                    signature,
                    found: false,
                    confirmed: false,
                    finalized: false,
                };
            }

            const confirmationStatus = status.value.confirmationStatus;

            return {
                signature,
                found: true,
                confirmed: confirmationStatus === 'confirmed' || confirmationStatus === 'finalized',
                finalized: confirmationStatus === 'finalized',
                slot: status.value.slot,
                confirmations: status.value.confirmations || 0,
                err: status.value.err,
            };
        } catch (error) {
            logger.error('Error verifying transaction', { error, signature });
            throw error;
        }
    }

    /**
     * Get detailed transaction information
     */
    public async getTransactionDetails(signature: string): Promise<TransactionDetails | null> {
        try {
            const connection = getSolanaConnection();

            // Get parsed transaction
            const transaction = await connection.getParsedTransaction(signature, {
                maxSupportedTransactionVersion: 0,
                commitment: 'confirmed',
            });

            if (!transaction) {
                logger.warn('Transaction not found', { signature });
                return null;
            }

            // Extract transaction details
            const accountKeys = transaction.transaction.message.accountKeys;
            const instructions = transaction.transaction.message.instructions;

            // Get from/to addresses
            const from: string[] = [];
            const to: string[] = [];
            let amount = 0;
            let type = 'unknown';

            // Parse instructions to extract transfer details
            for (const instruction of instructions) {
                if ('parsed' in instruction && instruction.parsed) {
                    const parsed = instruction.parsed;

                    if (parsed.type === 'transfer') {
                        type = 'transfer';
                        if (parsed.info.source) from.push(parsed.info.source);
                        if (parsed.info.destination) to.push(parsed.info.destination);
                        if (parsed.info.lamports) amount += parsed.info.lamports;
                    }
                }
            }

            // Get confirmations
            const currentSlot = await connection.getSlot();
            const confirmations = transaction.slot ? currentSlot - transaction.slot : 0;

            return {
                signature,
                slot: transaction.slot,
                blockTime: transaction.blockTime,
                confirmations,
                status: transaction.meta?.err ? 'failed' : 'success',
                fee: transaction.meta?.fee || 0,
                from: from.length > 0 ? from : accountKeys.slice(0, 1).map(k => k.pubkey.toBase58()),
                to: to.length > 0 ? to : accountKeys.slice(1, 2).map(k => k.pubkey.toBase58()),
                amount,
                type,
                raw: transaction,
            };
        } catch (error) {
            logger.error('Error getting transaction details', { error, signature });
            throw error;
        }
    }

    /**
     * Wait for transaction confirmation
     */
    public async waitForConfirmation(
        signature: string,
        commitment: 'processed' | 'confirmed' | 'finalized' = 'confirmed',
        timeout: number = 60000
    ): Promise<boolean> {
        try {
            const connection = getSolanaConnection();
            const startTime = Date.now();

            while (Date.now() - startTime < timeout) {
                const status = await connection.getSignatureStatus(signature);

                if (status?.value?.confirmationStatus === commitment) {
                    return true;
                }

                if (status?.value?.err) {
                    logger.error('Transaction failed', { signature, error: status.value.err });
                    return false;
                }

                // Wait 1 second before checking again
                await new Promise(resolve => setTimeout(resolve, 1000));
            }

            logger.warn('Transaction confirmation timeout', { signature, commitment });
            return false;
        } catch (error) {
            logger.error('Error waiting for confirmation', { error, signature });
            throw error;
        }
    }

    /**
     * Get transaction signatures for an address
     */
    public async getTransactionsForAddress(
        address: string,
        limit: number = 10
    ): Promise<ConfirmedSignatureInfo[]> {
        try {
            const connection = getSolanaConnection();
            const publicKey = new PublicKey(address);

            const signatures = await connection.getSignaturesForAddress(publicKey, {
                limit,
            });

            return signatures;
        } catch (error) {
            logger.error('Error getting transactions for address', { error, address });
            throw error;
        }
    }

    /**
     * Batch verify multiple transactions
     */
    public async batchVerifyTransactions(signatures: string[]): Promise<TransactionStatus[]> {
        try {
            const results = await Promise.all(
                signatures.map(sig => this.verifyTransaction(sig))
            );

            return results;
        } catch (error) {
            logger.error('Error batch verifying transactions', { error });
            throw error;
        }
    }

    /**
     * Check if transaction is finalized
     */
    public async isFinalized(signature: string): Promise<boolean> {
        const status = await this.verifyTransaction(signature);
        return status.finalized;
    }

    /**
     * Get transaction age in seconds
     */
    public async getTransactionAge(signature: string): Promise<number | null> {
        const details = await this.getTransactionDetails(signature);

        if (!details || !details.blockTime) {
            return null;
        }

        const now = Math.floor(Date.now() / 1000);
        return now - details.blockTime;
    }
}

// Singleton instance
let verifier: TransactionVerifier | null = null;

/**
 * Get transaction verifier instance
 */
export function getTransactionVerifier(): TransactionVerifier {
    if (!verifier) {
        verifier = new TransactionVerifier();
    }
    return verifier;
}

export default TransactionVerifier;
