/**
 * Module 5: AI Report Generation Agent
 * 
 * Generates natural language reports for transaction verification
 */

import { ChatOpenAI } from 'langchain/chat_models/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import { logger } from '../../utils/logger';
import { TransactionDetails } from '../../solana/transaction-verifier';
import { MerkleProof } from '../../solana/merkle-proof';
import { ValidationResult } from '../../solana/proof-validator';

export interface GeneratedReport {
    title: string;
    executiveSummary: string;
    technicalDetails: string;
    verificationStatus: string;
    recommendations: string;
    fullReport: string;
}

export class ReportAgent {
    private model: ChatOpenAI;

    constructor() {
        const apiKey = process.env.OPENAI_API_KEY;

        this.model = new ChatOpenAI({
            openAIApiKey: apiKey,
            modelName: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
            temperature: 0.5,
        });
    }

    /**
     * Generate a comprehensive verification report
     */
    public async generateReport(
        signature: string,
        details: TransactionDetails,
        merkleProof: MerkleProof,
        validation: ValidationResult
    ): Promise<GeneratedReport> {
        try {
            const systemPrompt = `You are a professional blockchain auditor creating verification reports for Solana transactions.
Generate clear, professional reports suitable for legal, audit, or compliance purposes.
Use formal language and include all technical details.`;

            const userPrompt = `Generate a comprehensive verification report for this Solana transaction:

Transaction Signature: ${signature}
Status: ${details.status}
Confirmations: ${details.confirmations}
Block Time: ${details.blockTime ? new Date(details.blockTime * 1000).toISOString() : 'N/A'}
Amount: ${details.amount / 1e9} SOL
Fee: ${details.fee / 1e9} SOL
From: ${details.from.join(', ')}
To: ${details.to.join(', ')}

Merkle Proof:
- Root: ${merkleProof.root}
- Verified: ${merkleProof.verified}
- Depth: ${merkleProof.depth}

Validation:
- Valid: ${validation.valid}
- Transaction Exists: ${validation.checks.transactionExists}
- Confirmed: ${validation.checks.transactionConfirmed}
- Merkle Proof Valid: ${validation.checks.merkleProofValid}
- Integrity Verified: ${validation.checks.integrityVerified}

Generate a report with these sections:
1. Executive Summary
2. Technical Details
3. Verification Status
4. Recommendations

Format as JSON:
{
  "title": "Transaction Verification Report",
  "executiveSummary": "...",
  "technicalDetails": "...",
  "verificationStatus": "...",
  "recommendations": "..."
}`;

            const messages = [
                new SystemMessage(systemPrompt),
                new HumanMessage(userPrompt),
            ];

            const response = await this.model.call(messages);
            const content = response.content.toString();

            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Failed to parse AI response');
            }

            const report: Omit<GeneratedReport, 'fullReport'> = JSON.parse(jsonMatch[0]);

            // Combine all sections into full report
            const fullReport = `
${report.title}
${'='.repeat(report.title.length)}

EXECUTIVE SUMMARY
${report.executiveSummary}

TECHNICAL DETAILS
${report.technicalDetails}

VERIFICATION STATUS
${report.verificationStatus}

RECOMMENDATIONS
${report.recommendations}

---
Report generated: ${new Date().toISOString()}
Transaction: ${signature}
      `.trim();

            logger.info('Report generated', { signature });

            return {
                ...report,
                fullReport,
            };
        } catch (error) {
            logger.error('Error generating report', { error, signature });

            // Return basic report on error
            return {
                title: 'Transaction Verification Report',
                executiveSummary: `Verification report for transaction ${signature}`,
                technicalDetails: `Status: ${details.status}, Confirmations: ${details.confirmations}`,
                verificationStatus: validation.valid ? 'VERIFIED' : 'VERIFICATION FAILED',
                recommendations: 'Manual review recommended',
                fullReport: 'Report generation failed - manual review required',
            };
        }
    }

    /**
     * Generate a brief summary
     */
    public async generateSummary(
        signature: string,
        details: TransactionDetails
    ): Promise<string> {
        try {
            const prompt = `Summarize this Solana transaction in 2-3 sentences:
Transaction: ${signature}
Status: ${details.status}
Amount: ${details.amount / 1e9} SOL
From: ${details.from[0]} to ${details.to[0]}`;

            const response = await this.model.call([new HumanMessage(prompt)]);
            return response.content.toString();
        } catch (error) {
            logger.error('Error generating summary', { error });
            return `Transaction ${signature} - ${details.status}`;
        }
    }

    /**
     * Check if report generation is available
     */
    public isAvailable(): boolean {
        return !!process.env.OPENAI_API_KEY;
    }
}

// Singleton instance
let reportAgent: ReportAgent | null = null;

/**
 * Get report agent instance
 */
export function getReportAgent(): ReportAgent {
    if (!reportAgent) {
        reportAgent = new ReportAgent();
    }
    return reportAgent;
}

export default ReportAgent;
