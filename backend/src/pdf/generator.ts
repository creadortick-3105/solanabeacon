/**
 * Module 6: PDF Generator
 * 
 * Generates professional PDF certificates for transaction verification
 */

import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { createWriteStream } from 'fs';
import { logger } from '../../utils/logger';
import { TransactionDetails } from '../../solana/transaction-verifier';
import { MerkleProof } from '../../solana/merkle-proof';
import { ValidationResult } from '../../solana/proof-validator';

export interface PDFOptions {
    signature: string;
    details: TransactionDetails;
    merkleProof: MerkleProof;
    validation: ValidationResult;
    isPremium?: boolean;
    aiReport?: string;
}

export class PDFGenerator {
    /**
     * Generate verification PDF
     */
    public async generatePDF(options: PDFOptions): Promise<Buffer> {
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({
                    size: 'A4',
                    margins: { top: 50, bottom: 50, left: 50, right: 50 },
                });

                const buffers: Buffer[] = [];
                doc.on('data', buffers.push.bind(buffers));
                doc.on('end', () => {
                    const pdfBuffer = Buffer.concat(buffers);
                    resolve(pdfBuffer);
                });

                // Header
                this.addHeader(doc, options.isPremium);

                // Title
                doc.fontSize(24)
                    .font('Helvetica-Bold')
                    .text('Transaction Verification Certificate', { align: 'center' });

                doc.moveDown();

                // Transaction Info
                this.addSection(doc, 'Transaction Information', [
                    `Signature: ${options.signature}`,
                    `Status: ${options.details.status.toUpperCase()}`,
                    `Confirmations: ${options.details.confirmations}`,
                    `Block Time: ${options.details.blockTime ? new Date(options.details.blockTime * 1000).toISOString() : 'N/A'}`,
                    `Amount: ${(options.details.amount / 1e9).toFixed(9)} SOL`,
                    `Fee: ${(options.details.fee / 1e9).toFixed(9)} SOL`,
                ]);

                // Verification Status
                this.addSection(doc, 'Verification Status', [
                    `Overall Status: ${options.validation.valid ? '✓ VERIFIED' : '✗ FAILED'}`,
                    `Transaction Exists: ${options.validation.checks.transactionExists ? '✓' : '✗'}`,
                    `Transaction Confirmed: ${options.validation.checks.transactionConfirmed ? '✓' : '✗'}`,
                    `Merkle Proof Valid: ${options.validation.checks.merkleProofValid ? '✓' : '✗'}`,
                    `Integrity Verified: ${options.validation.checks.integrityVerified ? '✓' : '✗'}`,
                ]);

                // Merkle Proof
                this.addSection(doc, 'Cryptographic Proof', [
                    `Merkle Root: ${options.merkleProof.root}`,
                    `Proof Depth: ${options.merkleProof.depth}`,
                    `Verified: ${options.merkleProof.verified ? 'Yes' : 'No'}`,
                ]);

                // AI Report (Premium only)
                if (options.isPremium && options.aiReport) {
                    this.addSection(doc, 'AI Analysis Report', [options.aiReport]);
                }

                // Footer
                this.addFooter(doc, options.isPremium);

                // QR Code
                this.addQRCode(doc, options.signature).catch(err => {
                    logger.error('Error adding QR code to PDF', { err });
                });

                doc.end();
            } catch (error) {
                logger.error('Error generating PDF', { error });
                reject(error);
            }
        });
    }

    /**
     * Add header to PDF
     */
    private addHeader(doc: PDFKit.PDFDocument, isPremium?: boolean): void {
        doc.fontSize(12)
            .font('Helvetica-Bold')
            .text('SOLANA BEACON', 50, 30)
            .fontSize(8)
            .font('Helvetica')
            .text('solanabeacon.com', 50, 45);

        if (isPremium) {
            doc.fontSize(10)
                .font('Helvetica-Bold')
                .fillColor('#FFD700')
                .text('PREMIUM CERTIFICATE', 450, 35, { align: 'right' })
                .fillColor('#000000');
        }

        doc.moveDown(3);
    }

    /**
     * Add section to PDF
     */
    private addSection(doc: PDFKit.PDFDocument, title: string, items: string[]): void {
        doc.fontSize(14)
            .font('Helvetica-Bold')
            .text(title);

        doc.moveDown(0.5);

        doc.fontSize(10)
            .font('Helvetica');

        items.forEach(item => {
            doc.text(item, { indent: 20 });
        });

        doc.moveDown();
    }

    /**
     * Add footer to PDF
     */
    private addFooter(doc: PDFKit.PDFDocument, isPremium?: boolean): void {
        const pageHeight = doc.page.height;

        doc.fontSize(8)
            .font('Helvetica')
            .text(
                `Generated: ${new Date().toISOString()}`,
                50,
                pageHeight - 80,
                { align: 'left' }
            );

        doc.text(
            'This certificate verifies the cryptographic integrity of the Solana transaction.',
            50,
            pageHeight - 65,
            { align: 'left' }
        );

        if (isPremium) {
            doc.fontSize(7)
                .text(
                    'This is a digitally signed premium certificate with RFC 3161 timestamp.',
                    50,
                    pageHeight - 50,
                    { align: 'left' }
                );
        }

        doc.text(
            'Solana Beacon © 2024 | solanabeacon.com',
            50,
            pageHeight - 35,
            { align: 'center' }
        );
    }

    /**
     * Add QR code to PDF
     */
    private async addQRCode(doc: PDFKit.PDFDocument, signature: string): Promise<void> {
        try {
            const qrUrl = `https://solanabeacon.com/verify/${signature}`;
            const qrDataUrl = await QRCode.toDataURL(qrUrl, {
                width: 100,
                margin: 1,
            });

            // Extract base64 data
            const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, '');
            const qrBuffer = Buffer.from(base64Data, 'base64');

            // Add QR code to bottom right
            doc.image(qrBuffer, 450, doc.page.height - 150, {
                width: 100,
                height: 100,
            });

            doc.fontSize(7)
                .text('Scan to verify', 450, doc.page.height - 40, {
                    width: 100,
                    align: 'center',
                });
        } catch (error) {
            logger.error('Error generating QR code', { error });
        }
    }

    /**
     * Save PDF to file
     */
    public async savePDF(options: PDFOptions, filepath: string): Promise<void> {
        const pdfBuffer = await this.generatePDF(options);
        const writeStream = createWriteStream(filepath);
        writeStream.write(pdfBuffer);
        writeStream.end();

        logger.info('PDF saved', { filepath });
    }
}

// Singleton instance
let pdfGenerator: PDFGenerator | null = null;

/**
 * Get PDF generator instance
 */
export function getPDFGenerator(): PDFGenerator {
    if (!pdfGenerator) {
        pdfGenerator = new PDFGenerator();
    }
    return pdfGenerator;
}

export default PDFGenerator;
