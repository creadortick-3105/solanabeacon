/**
 * Module 3: Proof Validator
 * 
 * Validates Merkle proofs and verifies cryptographic signatures
 */

import { getMerkleProofGenerator, MerkleProof } from './merkle-proof';
import { getTransactionVerifier } from './transaction-verifier';
import { logger } from '../utils/logger';

export interface ValidationResult {
    valid: boolean;
    signature: string;
    checks: {
        transactionExists: boolean;
        transactionConfirmed: boolean;
        merkleProofValid: boolean;
        integrityVerified: boolean;
    };
    errors: string[];
    warnings: string[];
}

export class ProofValidator {
    /**
     * Validate a complete transaction proof
     */
    public async validateProof(
        signature: string,
        proof?: MerkleProof
    ): Promise<ValidationResult> {
        const errors: string[] = [];
        const warnings: string[] = [];
        const checks = {
            transactionExists: false,
            transactionConfirmed: false,
            merkleProofValid: false,
            integrityVerified: false,
        };

        try {
            // Step 1: Verify transaction exists
            const verifier = getTransactionVerifier();
            const txStatus = await verifier.verifyTransaction(signature);

            if (!txStatus.found) {
                errors.push('Transaction not found on blockchain');
                return { valid: false, signature, checks, errors, warnings };
            }

            checks.transactionExists = true;

            // Step 2: Check if transaction is confirmed
            if (!txStatus.confirmed) {
                warnings.push('Transaction is not yet confirmed');
            } else {
                checks.transactionConfirmed = true;
            }

            if (!txStatus.finalized) {
                warnings.push('Transaction is not yet finalized');
            }

            // Step 3: Check for transaction errors
            if (txStatus.err) {
                errors.push(`Transaction failed: ${JSON.stringify(txStatus.err)}`);
            }

            // Step 4: Generate or validate Merkle proof
            const proofGenerator = getMerkleProofGenerator();

            if (proof) {
                // Validate provided proof
                const isValid = proofGenerator.verifyProof(proof.leaf, proof.path, proof.root);

                if (!isValid) {
                    errors.push('Merkle proof verification failed');
                } else {
                    checks.merkleProofValid = true;
                }

                // Verify integrity against current blockchain state
                const integrityCheck = await proofGenerator.verifyTransactionIntegrity(
                    signature,
                    proof
                );

                if (!integrityCheck) {
                    errors.push('Transaction integrity verification failed - data may have been tampered');
                } else {
                    checks.integrityVerified = true;
                }
            } else {
                // Generate new proof
                const generatedProof = await proofGenerator.generateTransactionProof(signature);

                if (generatedProof.verified) {
                    checks.merkleProofValid = true;
                    checks.integrityVerified = true;
                } else {
                    errors.push('Failed to generate valid Merkle proof');
                }
            }

            // Determine overall validity
            const valid = checks.transactionExists &&
                checks.transactionConfirmed &&
                checks.merkleProofValid &&
                checks.integrityVerified &&
                errors.length === 0;

            logger.info('Proof validation completed', {
                signature,
                valid,
                checks,
                errorCount: errors.length,
                warningCount: warnings.length,
            });

            return {
                valid,
                signature,
                checks,
                errors,
                warnings,
            };
        } catch (error) {
            logger.error('Error validating proof', { error, signature });
            errors.push(`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`);

            return {
                valid: false,
                signature,
                checks,
                errors,
                warnings,
            };
        }
    }

    /**
     * Batch validate multiple proofs
     */
    public async batchValidate(signatures: string[]): Promise<ValidationResult[]> {
        try {
            const results = await Promise.all(
                signatures.map(sig => this.validateProof(sig))
            );

            logger.info('Batch validation completed', {
                total: signatures.length,
                valid: results.filter(r => r.valid).length,
                invalid: results.filter(r => !r.valid).length,
            });

            return results;
        } catch (error) {
            logger.error('Error in batch validation', { error });
            throw error;
        }
    }

    /**
     * Quick validation (only checks if transaction exists and is confirmed)
     */
    public async quickValidate(signature: string): Promise<boolean> {
        try {
            const verifier = getTransactionVerifier();
            const status = await verifier.verifyTransaction(signature);

            return status.found && status.confirmed && !status.err;
        } catch (error) {
            logger.error('Error in quick validation', { error, signature });
            return false;
        }
    }

    /**
     * Deep validation (includes all checks plus additional security checks)
     */
    public async deepValidate(signature: string): Promise<ValidationResult> {
        const result = await this.validateProof(signature);

        try {
            // Additional security checks
            const verifier = getTransactionVerifier();
            const details = await verifier.getTransactionDetails(signature);

            if (details) {
                // Check transaction age
                const age = await verifier.getTransactionAge(signature);

                if (age && age < 60) {
                    result.warnings.push('Transaction is very recent (less than 1 minute old)');
                }

                // Check confirmations
                if (details.confirmations < 32) {
                    result.warnings.push(`Low confirmation count: ${details.confirmations} (recommended: 32+)`);
                }
            }
        } catch (error) {
            logger.error('Error in deep validation additional checks', { error });
            result.warnings.push('Could not perform all security checks');
        }

        return result;
    }
}

// Singleton instance
let validator: ProofValidator | null = null;

/**
 * Get proof validator instance
 */
export function getProofValidator(): ProofValidator {
    if (!validator) {
        validator = new ProofValidator();
    }
    return validator;
}

export default ProofValidator;
