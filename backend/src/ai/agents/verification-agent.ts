/**
 * Module 5: AI Verification Agent
 * 
 * AI agent for automated transaction analysis and risk detection
 */

import { ChatOpenAI } from 'langchain/chat_models/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import { logger } from '../../utils/logger';
import { TransactionDetails } from '../../solana/transaction-verifier';

export interface AnalysisResult {
    riskLevel: 'low' | 'medium' | 'high';
    score: number;
    findings: string[];
    recommendations: string[];
    summary: string;
}

export class VerificationAgent {
    private model: ChatOpenAI;

    constructor() {
        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            logger.warn('OpenAI API key not configured - AI features will be disabled');
        }

        this.model = new ChatOpenAI({
            openAIApiKey: apiKey,
            modelName: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
            temperature: parseFloat(process.env.AI_TEMPERATURE || '0.3'),
        });
    }

    /**
     * Analyze a transaction for suspicious patterns
     */
    public async analyzeTransaction(
        signature: string,
        details: TransactionDetails
    ): Promise<AnalysisResult> {
        try {
            const systemPrompt = `You are an expert blockchain security analyst specializing in Solana transactions.
Analyze the provided transaction data and identify any suspicious patterns, security risks, or anomalies.
Provide a risk assessment (low/medium/high), specific findings, and actionable recommendations.
Be concise and technical.`;

            const userPrompt = `Analyze this Solana transaction:

Signature: ${signature}
Status: ${details.status}
Amount: ${details.amount} lamports
From: ${details.from.join(', ')}
To: ${details.to.join(', ')}
Fee: ${details.fee} lamports
Type: ${details.type}
Confirmations: ${details.confirmations}
Block Time: ${details.blockTime ? new Date(details.blockTime * 1000).toISOString() : 'N/A'}

Provide analysis in JSON format:
{
  "riskLevel": "low|medium|high",
  "score": 0-100,
  "findings": ["finding1", "finding2"],
  "recommendations": ["rec1", "rec2"],
  "summary": "brief summary"
}`;

            const messages = [
                new SystemMessage(systemPrompt),
                new HumanMessage(userPrompt),
            ];

            const response = await this.model.call(messages);
            const content = response.content.toString();

            // Parse JSON response
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Failed to parse AI response');
            }

            const analysis: AnalysisResult = JSON.parse(jsonMatch[0]);

            logger.info('Transaction analysis completed', {
                signature,
                riskLevel: analysis.riskLevel,
                score: analysis.score,
            });

            return analysis;
        } catch (error) {
            logger.error('Error analyzing transaction', { error, signature });

            // Return default analysis on error
            return {
                riskLevel: 'low',
                score: 50,
                findings: ['Analysis unavailable'],
                recommendations: ['Manual review recommended'],
                summary: 'Automated analysis could not be completed',
            };
        }
    }

    /**
     * Batch analyze multiple transactions
     */
    public async batchAnalyze(
        transactions: Array<{ signature: string; details: TransactionDetails }>
    ): Promise<AnalysisResult[]> {
        try {
            const results = await Promise.all(
                transactions.map(tx => this.analyzeTransaction(tx.signature, tx.details))
            );

            return results;
        } catch (error) {
            logger.error('Error in batch analysis', { error });
            throw error;
        }
    }

    /**
     * Check if AI features are available
     */
    public isAvailable(): boolean {
        return !!process.env.OPENAI_API_KEY;
    }
}

// Singleton instance
let verificationAgent: VerificationAgent | null = null;

/**
 * Get verification agent instance
 */
export function getVerificationAgent(): VerificationAgent {
    if (!verificationAgent) {
        verificationAgent = new VerificationAgent();
    }
    return verificationAgent;
}

export default VerificationAgent;
