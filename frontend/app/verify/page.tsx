'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Shield, ArrowLeft, Search, Download, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'
import { apiClient, VerificationResult } from '@/lib/api-client'

export default function VerifyPage() {
    const [signature, setSignature] = useState('')
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<VerificationResult | null>(null)
    const [error, setError] = useState('')

    const handleVerify = async () => {
        if (!signature.trim()) {
            setError('Please enter a transaction signature')
            return
        }

        setLoading(true)
        setError('')
        setResult(null)

        try {
            const data = await apiClient.verifyTransaction(signature)
            setResult(data)
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to verify transaction')
        } finally {
            setLoading(false)
        }
    }

    const handleDownloadPDF = async (premium: boolean = false) => {
        try {
            const blob = await apiClient.downloadPDF(signature, premium)
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `solana-verification-${signature.slice(0, 8)}.pdf`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            document.body.removeChild(a)
        } catch (err) {
            setError('Failed to download PDF')
        }
    }

    return (
        <div className="min-h-screen py-12 px-4">
            {/* Navigation */}
            <nav className="max-w-7xl mx-auto mb-8">
                <Link href="/" className="inline-flex items-center text-gray-400 hover:text-white transition">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Home
                </Link>
            </nav>

            {/* Header */}
            <div className="max-w-4xl mx-auto text-center mb-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-solana-purple/20 mb-4">
                    <Shield className="w-8 h-8 text-solana-purple" />
                </div>
                <h1 className="text-4xl font-bold mb-4">
                    Verify Solana Transaction
                </h1>
                <p className="text-gray-400 text-lg">
                    Enter a transaction signature to verify its integrity with cryptographic proof
                </p>
            </div>

            {/* Verification Form */}
            <div className="max-w-4xl mx-auto">
                <div className="glass-effect p-8 rounded-2xl mb-8">
                    <label className="block text-sm font-medium mb-2">
                        Transaction Signature
                    </label>
                    <div className="flex gap-4">
                        <input
                            type="text"
                            value={signature}
                            onChange={(e) => setSignature(e.target.value)}
                            placeholder="Enter Solana transaction signature..."
                            className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-solana-purple transition"
                            onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
                        />
                        <button
                            onClick={handleVerify}
                            disabled={loading}
                            className="btn-primary inline-flex items-center px-6"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                                    Verifying...
                                </>
                            ) : (
                                <>
                                    <Search className="w-5 h-5 mr-2" />
                                    Verify
                                </>
                            )}
                        </button>
                    </div>
                    {error && (
                        <p className="mt-3 text-red-400 text-sm">{error}</p>
                    )}
                </div>

                {/* Results */}
                {result && (
                    <div className="space-y-6">
                        {/* Status */}
                        <div className="glass-effect p-6 rounded-2xl">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-2xl font-bold">Verification Result</h2>
                                {result.status.finalized ? (
                                    <CheckCircle className="w-8 h-8 text-green-500" />
                                ) : result.status.confirmed ? (
                                    <AlertTriangle className="w-8 h-8 text-yellow-500" />
                                ) : (
                                    <XCircle className="w-8 h-8 text-red-500" />
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-gray-400 text-sm">Status</p>
                                    <p className="font-bold capitalize">{result.status.finalized ? 'Finalized' : 'Confirmed'}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">Success</p>
                                    <p className="font-bold">{result.details.status === 'success' ? 'Yes' : 'No'}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">Slot</p>
                                    <p className="font-mono text-sm">{result.details.slot}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">Fee</p>
                                    <p className="font-mono text-sm">{result.details.fee / 1e9} SOL</p>
                                </div>
                            </div>
                        </div>

                        {/* Merkle Proof */}
                        <div className="glass-effect p-6 rounded-2xl">
                            <h3 className="text-xl font-bold mb-4">Cryptographic Proof</h3>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-gray-400 text-sm">Merkle Root</p>
                                    <p className="font-mono text-xs break-all bg-black/30 p-2 rounded">
                                        {result.merkleProof.root}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm">Proof Elements</p>
                                    <p className="text-sm">{result.merkleProof.path.length} elements</p>
                                </div>
                            </div>
                        </div>

                        {/* AI Analysis */}
                        {result.aiAnalysis && (
                            <div className="glass-effect p-6 rounded-2xl">
                                <h3 className="text-xl font-bold mb-4">AI Analysis</h3>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-gray-400 text-sm">Risk Level</p>
                                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${result.aiAnalysis.riskLevel === 'low' ? 'bg-green-500/20 text-green-500' :
                                            result.aiAnalysis.riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-500' :
                                                'bg-red-500/20 text-red-500'
                                            }`}>
                                            {result.aiAnalysis.riskLevel.toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-gray-400 text-sm mb-2">Summary</p>
                                        <p className="text-sm">{result.aiAnalysis.summary}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Download Options */}
                        <div className="glass-effect p-6 rounded-2xl">
                            <h3 className="text-xl font-bold mb-4">Download Certificate</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <a
                                    href={apiClient.getDownloadUrl(signature, false)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-secondary inline-flex items-center justify-center"
                                >
                                    <Download className="w-5 h-5 mr-2" />
                                    Basic PDF (Free)
                                </a>
                                <Link
                                    href={`/premium?signature=${signature}`}
                                    className="btn-primary inline-flex items-center justify-center"
                                >
                                    <Download className="w-5 h-5 mr-2" />
                                    Premium PDF ($0.50-$2.00)
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
