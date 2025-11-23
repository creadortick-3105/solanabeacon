/**
 * Module 3: Merkle Proof Generator
 * 
 * Generates cryptographic Merkle proofs for Solana transactions
 * to verify transaction integrity.
 */

import { createHash } from 'crypto';
import { getSolanaConnection } from './connection';
import { logger } from '../utils/logger';

export interface MerkleProof {
    signature: string;
    root: string;
    leaf: string;
    path: MerkleProofPath[];
    depth: number;
    index: number;
    verified: boolean;
}

export interface MerkleProofPath {
    hash: string;
    position: 'left' | 'right';
    level: number;
}

export interface TransactionProofData {
    signature: string;
    slot: number;
    blockTime: number | null;
    transactionHash: string;
    accountHashes: string[];
    instructionHashes: string[];
    merkleRoot: string;
}

export class MerkleProofGenerator {
    /**
     * Generate SHA-256 hash
     */
    private hash(data: string): string {
        return createHash('sha256').update(data).digest('hex');
    }

    /**
     * Combine two hashes
     */
    private combineHashes(left: string, right: string): string {
        return this.hash(left + right);
    }

    /**
     * Build Merkle tree from leaves
     */
    private buildMerkleTree(leaves: string[]): string[][] {
        if (leaves.length === 0) {
            throw new Error('Cannot build Merkle tree from empty leaves');
        }

        const tree: string[][] = [leaves];
        let currentLevel = leaves;

        while (currentLevel.length > 1) {
            const nextLevel: string[] = [];

            for (let i = 0; i < currentLevel.length; i += 2) {
                const left = currentLevel[i];
                const right = i + 1 < currentLevel.length ? currentLevel[i + 1] : left;
                nextLevel.push(this.combineHashes(left, right));
            }

            tree.push(nextLevel);
            currentLevel = nextLevel;
        }

        return tree;
    }

    /**
     * Generate Merkle proof for a specific leaf
     */
    private generateProof(tree: string[][], leafIndex: number): MerkleProofPath[] {
        const proof: MerkleProofPath[] = [];
        let index = leafIndex;

        for (let level = 0; level < tree.length - 1; level++) {
            const currentLevel = tree[level];
            const isRightNode = index % 2 === 1;
            const siblingIndex = isRightNode ? index - 1 : index + 1;

            if (siblingIndex < currentLevel.length) {
                proof.push({
                    hash: currentLevel[siblingIndex],
                    position: isRightNode ? 'left' : 'right',
                    level,
                });
            }

            index = Math.floor(index / 2);
        }

        return proof;
    }

    /**
     * Verify a Merkle proof
     */
    public verifyProof(leaf: string, proof: MerkleProofPath[], root: string): boolean {
        let computedHash = leaf;

        for (const node of proof) {
            if (node.position === 'left') {
                computedHash = this.combineHashes(node.hash, computedHash);
            } else {
                computedHash = this.combineHashes(computedHash, node.hash);
            }
        }

        return computedHash === root;
    }

    /**
     * Extract transaction data for proof generation
     */
    public async extractTransactionData(signature: string): Promise<TransactionProofData> {
        try {
            const connection = getSolanaConnection();

            // Get transaction details
            const transaction = await connection.getParsedTransaction(signature, {
                maxSupportedTransactionVersion: 0,
                commitment: 'confirmed',
            });

            if (!transaction) {
                throw new Error(`Transaction not found: ${signature}`);
            }

            // Hash transaction signature
            const transactionHash = this.hash(signature);

            // Hash account keys
            const accountHashes = transaction.transaction.message.accountKeys.map(key =>
                this.hash(key.pubkey.toBase58())
            );

            // Hash instructions
            const instructionHashes = transaction.transaction.message.instructions.map((inst, idx) =>
                this.hash(JSON.stringify(inst) + idx)
            );

            // Combine all hashes to create leaves
            const allLeaves = [
                transactionHash,
                ...accountHashes,
                ...instructionHashes,
            ];

            // Build Merkle tree
            const tree = this.buildMerkleTree(allLeaves);
            const merkleRoot = tree[tree.length - 1][0];

            return {
                signature,
                slot: transaction.slot,
                blockTime: transaction.blockTime,
                transactionHash,
                accountHashes,
                instructionHashes,
                merkleRoot,
            };
        } catch (error) {
            logger.error('Error extracting transaction data', { error, signature });
            throw error;
        }
    }

    /**
     * Generate complete Merkle proof for a transaction
     */
    public async generateTransactionProof(signature: string): Promise<MerkleProof> {
        try {
            // Extract transaction data
            const txData = await this.extractTransactionData(signature);

            // Create leaves array
            const leaves = [
                txData.transactionHash,
                ...txData.accountHashes,
                ...txData.instructionHashes,
            ];

            // Build Merkle tree
            const tree = this.buildMerkleTree(leaves);
            const root = tree[tree.length - 1][0];

            // Generate proof for the transaction hash (first leaf)
            const leafIndex = 0;
            const path = this.generateProof(tree, leafIndex);

            // Verify the proof
            const verified = this.verifyProof(leaves[leafIndex], path, root);

            const proof: MerkleProof = {
                signature,
                root,
                leaf: leaves[leafIndex],
                path,
                depth: tree.length - 1,
                index: leafIndex,
                verified,
            };

            logger.info('Merkle proof generated', {
                signature,
                verified,
                depth: proof.depth,
            });

            return proof;
        } catch (error) {
            logger.error('Error generating Merkle proof', { error, signature });
            throw error;
        }
    }

    /**
     * Generate proof for all transaction components
     */
    public async generateCompleteProof(signature: string) {
        try {
            const txData = await this.extractTransactionData(signature);
            const leaves = [
                txData.transactionHash,
                ...txData.accountHashes,
                ...txData.instructionHashes,
            ];

            const tree = this.buildMerkleTree(leaves);
            const root = tree[tree.length - 1][0];

            // Generate proofs for all leaves
            const proofs = leaves.map((leaf, index) => ({
                type: index === 0 ? 'transaction' : index <= txData.accountHashes.length ? 'account' : 'instruction',
                leaf,
                path: this.generateProof(tree, index),
                verified: this.verifyProof(leaf, this.generateProof(tree, index), root),
            }));

            return {
                signature,
                root,
                slot: txData.slot,
                blockTime: txData.blockTime,
                proofs,
                tree,
            };
        } catch (error) {
            logger.error('Error generating complete proof', { error, signature });
            throw error;
        }
    }

    /**
     * Verify transaction integrity using Merkle proof
     */
    public async verifyTransactionIntegrity(
        signature: string,
        proof: MerkleProof
    ): Promise<boolean> {
        try {
            // Re-generate proof from current blockchain state
            const currentProof = await this.generateTransactionProof(signature);

            // Compare roots
            if (currentProof.root !== proof.root) {
                logger.warn('Merkle root mismatch', {
                    signature,
                    expected: proof.root,
                    actual: currentProof.root,
                });
                return false;
            }

            // Verify the provided proof
            return this.verifyProof(proof.leaf, proof.path, proof.root);
        } catch (error) {
            logger.error('Error verifying transaction integrity', { error, signature });
            return false;
        }
    }
}

// Singleton instance
let proofGenerator: MerkleProofGenerator | null = null;

/**
 * Get Merkle proof generator instance
 */
export function getMerkleProofGenerator(): MerkleProofGenerator {
    if (!proofGenerator) {
        proofGenerator = new MerkleProofGenerator();
    }
    return proofGenerator;
}

export default MerkleProofGenerator;
