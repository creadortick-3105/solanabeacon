import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export interface VerificationResult {
    signature: string
    status: 'confirmed' | 'finalized' | 'not_found'
    merkleProof: {
        root: string
        proof: string[]
        leaf: string
    }
    transaction: {
        slot: number
        blockTime: number
        fee: number
        success: boolean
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
            : `${API_URL}/api/payment/solana`

        const response = await axios.post(endpoint, { signature })
        return response.data
    }
}
