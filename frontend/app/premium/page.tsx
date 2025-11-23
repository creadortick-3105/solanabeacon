'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Shield, ArrowLeft, CreditCard, Wallet, Check } from 'lucide-react'
import { apiClient } from '@/lib/api-client'

export default function PremiumPage() {
    const searchParams = useSearchParams()
    const signature = searchParams.get('signature') || ''
    const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'solana'>('solana')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handlePayment = async () => {
        if (!signature) {
            setError('No transaction signature provided')
            return
        }

        setLoading(true)
        setError('')

        try {
            const result = await apiClient.createPayment(signature, paymentMethod)

            if (paymentMethod === 'stripe') {
                // Redirect to Stripe checkout
                window.location.href = result.url
            } else {
                // Show Solana Pay QR code
                alert('Solana Pay integration coming soon!')
            }
        } catch (err: any) {
            setError(err.response?.data?.error || 'Payment failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen py-12 px-4">
            {/* Navigation */}
            <nav className="max-w-7xl mx-auto mb-8">
                <Link href="/verify" className="inline-flex items-center text-gray-400 hover:text-white transition">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Verification
                </Link>
            </nav>

            {/* Header */}
            <div className="max-w-4xl mx-auto text-center mb-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-solana-purple/20 mb-4">
                    <Shield className="w-8 h-8 text-solana-purple" />
                </div>
                <h1 className="text-4xl font-bold mb-4">
                    Premium Verification Certificate
                </h1>
                <p className="text-gray-400 text-lg">
                    Get a digitally signed and timestamped PDF certificate
                </p>
            </div>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Features */}
                <div className="glass-effect p-8 rounded-2xl">
                    <h2 className="text-2xl font-bold mb-6">Premium Features</h2>
                    <ul className="space-y-4">
                        <li className="flex items-start">
                            <Check className="w-5 h-5 text-solana-green mr-3 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="font-bold">Digital Signature</p>
                                <p className="text-sm text-gray-400">X.509 certificate signature</p>
                            </div>
                        </li>
                        <li className="flex items-start">
                            <Check className="w-5 h-5 text-solana-green mr-3 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="font-bold">RFC 3161 Timestamp</p>
                                <p className="text-sm text-gray-400">Legally valid timestamp</p>
                            </div>
                        </li>
                        <li className="flex items-start">
                            <Check className="w-5 h-5 text-solana-green mr-3 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="font-bold">AI Analysis Report</p>
                                <p className="text-sm text-gray-400">Detailed risk assessment</p>
                            </div>
                        </li>
                        <li className="flex items-start">
                            <Check className="w-5 h-5 text-solana-green mr-3 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="font-bold">QR Code Verification</p>
                                <p className="text-sm text-gray-400">Instant online verification</p>
                            </div>
                        </li>
                        <li className="flex items-start">
                            <Check className="w-5 h-5 text-solana-green mr-3 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="font-bold">Priority Support</p>
                                <p className="text-sm text-gray-400">24/7 customer support</p>
                            </div>
                        </li>
                    </ul>
                </div>

                {/* Payment */}
                <div className="glass-effect p-8 rounded-2xl">
                    <h2 className="text-2xl font-bold mb-6">Select Payment Method</h2>

                    <div className="space-y-4 mb-6">
                        <button
                            onClick={() => setPaymentMethod('solana')}
                            className={`w-full p-4 rounded-lg border-2 transition ${paymentMethod === 'solana'
                                    ? 'border-solana-purple bg-solana-purple/10'
                                    : 'border-white/10 hover:border-white/20'
                                }`}
                        >
                            <div className="flex items-center">
                                <Wallet className="w-6 h-6 mr-3" />
                                <div className="text-left flex-1">
                                    <p className="font-bold">Pay with SOL</p>
                                    <p className="text-sm text-gray-400">0.002 - 0.008 SOL</p>
                                </div>
                                {paymentMethod === 'solana' && (
                                    <Check className="w-5 h-5 text-solana-green" />
                                )}
                            </div>
                        </button>

                        <button
                            onClick={() => setPaymentMethod('stripe')}
                            className={`w-full p-4 rounded-lg border-2 transition ${paymentMethod === 'stripe'
                                    ? 'border-solana-purple bg-solana-purple/10'
                                    : 'border-white/10 hover:border-white/20'
                                }`}
                        >
                            <div className="flex items-center">
                                <CreditCard className="w-6 h-6 mr-3" />
                                <div className="text-left flex-1">
                                    <p className="font-bold">Pay with Card</p>
                                    <p className="text-sm text-gray-400">$0.50 - $2.00 USD</p>
                                </div>
                                {paymentMethod === 'stripe' && (
                                    <Check className="w-5 h-5 text-solana-green" />
                                )}
                            </div>
                        </button>
                    </div>

                    {error && (
                        <p className="text-red-400 text-sm mb-4">{error}</p>
                    )}

                    <button
                        onClick={handlePayment}
                        disabled={loading || !signature}
                        className="btn-primary w-full"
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
