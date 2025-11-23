'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Shield, ArrowLeft, Wallet, Check } from 'lucide-react'
import { apiClient } from '@/lib/api-client'

export default function PremiumPage() {
    const searchParams = useSearchParams()
    const [signature, setSignature] = useState(searchParams.get('signature') || '')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        const sig = searchParams.get('signature')
        if (sig) setSignature(sig)
    }, [searchParams])

    const handlePayment = async () => {
        if (!signature) {
            setError('Please enter a transaction signature')
            return
        }

        setLoading(true)
        setError('')

        try {
            const result = await apiClient.createPayment(signature, 'solana')

            if (result.url) {
                window.location.href = result.url
            } else {
                setError('Failed to generate payment URL')
            }
        } catch (err: any) {
            console.error(err)
            setError(err.response?.data?.error || 'Payment failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen py-12 px-4 bg-[#0F0F23]">
            {/* Navigation */}
            <nav className="max-w-7xl mx-auto mb-8">
                <Link href="/verify" className="inline-flex items-center text-gray-400 hover:text-white transition">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Verification
                </Link>
            </nav>

            {/* Header */}
            <div className="max-w-4xl mx-auto text-center mb-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#9945FF]/20 mb-4">
                    <Shield className="w-8 h-8 text-[#9945FF]" />
                </div>
                <h1 className="text-4xl font-bold mb-4 text-white">
                    Premium Verification Certificate
                </h1>
                <p className="text-gray-400 text-lg">
                    Get a digitally signed and timestamped PDF certificate
                </p>
            </div>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Features */}
                <div className="glass-effect p-8 rounded-2xl bg-white/5 border border-white/10">
                    <h2 className="text-2xl font-bold mb-6 text-white">Premium Features</h2>
                    <ul className="space-y-4">
                        {[
                            { title: 'Digital Signature', desc: 'X.509 certificate signature' },
                            { title: 'RFC 3161 Timestamp', desc: 'Legally valid timestamp' },
                            { title: 'AI Analysis Report', desc: 'Detailed risk assessment' },
                            { title: 'QR Code Verification', desc: 'Instant online verification' },
                            { title: 'Priority Support', desc: '24/7 customer support' }
                        ].map((item, i) => (
                            <li key={i} className="flex items-start">
                                <Check className="w-5 h-5 text-[#14F195] mr-3 mt-1 flex-shrink-0" />
                                <div>
                                    <p className="font-bold text-white">{item.title}</p>
                                    <p className="text-sm text-gray-400">{item.desc}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Payment */}
                <div className="glass-effect p-8 rounded-2xl bg-white/5 border border-white/10">
                    <h2 className="text-2xl font-bold mb-6 text-white">Select Payment Method</h2>

                    {!searchParams.get('signature') && (
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-400 mb-2">
                                Transaction Signature
                            </label>
                            <input
                                type="text"
                                value={signature}
                                onChange={(e) => setSignature(e.target.value)}
                                placeholder="Enter signature to verify..."
                                className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#9945FF]"
                            />
                        </div>
                    )}

                    <div className="space-y-4 mb-6">
                        <button
                            className="w-full p-4 rounded-lg border-2 border-[#9945FF] bg-[#9945FF]/10 transition flex items-center cursor-default"
                        >
                            <Wallet className="w-6 h-6 mr-3 text-white" />
                            <div className="text-left flex-1">
                                <p className="font-bold text-white">Pay with SOL</p>
                                <p className="text-sm text-gray-400">0.002 - 0.008 SOL</p>
                            </div>
                            <Check className="w-5 h-5 text-[#14F195]" />
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-4">
                            <p className="text-red-400 text-sm">{error}</p>
                        </div>
                    )}

                    <button
                        onClick={handlePayment}
                        disabled={loading || !signature}
                        className={`w-full py-3 px-6 rounded-lg font-bold text-white transition-all ${loading || !signature
                            ? 'bg-gray-600 cursor-not-allowed opacity-50'
                            : 'bg-gradient-to-r from-[#9945FF] to-[#14F195] hover:shadow-lg hover:-translate-y-0.5'
                            }`}
                    >
                        {loading ? 'Processing...' : 'Proceed to Payment'}
                    </button>

                    <p className="text-xs text-gray-400 text-center mt-4">
                        Secure payment processing. Your data is encrypted.
                    </p>
                </div>
            </div>
        </div>
    )
}
