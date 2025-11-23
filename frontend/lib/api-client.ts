import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export interface VerificationResult {
    signature: string
    status: {
        confirmed: boolean
        finalized: boolean
        slot: number
        confirmations: number
    }
    merkleProof: {
        root: string
        path: Array<{
            hash: string
            position: 'left' | 'right'
            level: number
        }>
        leaf: string
        depth: number
        verified: boolean
    }
    details: {
        slot: number
        blockTime: number
        fee: number
        status: 'success' | 'failed'
        amount: number
        type: string
    }
    aiAnalysis?: {
        riskLevel: 'low' | 'medium' | 'high'
        findings: string[]
        recommendations: string[]
        summary: string
    }
}

export const apiClient = {
    async verifyTransaction(signature: string): Promise<VerificationResult> {
        const response = await axios.post(`${API_URL}/api/verify`, { signature })
        return response.data
    },

    getDownloadUrl(signature: string, premium: boolean = false): string {
        return `${API_URL}/api/verify/${signature}/pdf?premium=${premium}`
    },

    async downloadPDF(signature: string, premium: boolean = false): Promise<Blob> {
        const response = await axios.get(
            `${API_URL}/api/verify/${signature}/pdf`,
            {
                params: { premium },
                responseType: 'blob'
            }
        )
        return response.data
    },

    async createPayment(signature: string, method: 'stripe' | 'solana') {
        const endpoint = method === 'stripe'
            ? `${API_URL}/api/payment/stripe`
            : `${API_URL}/api/payment/solana`;
        const response = await axios.post(endpoint, { signature });
        return response.data; // expects { url?: string, message?: string }
    }
}

