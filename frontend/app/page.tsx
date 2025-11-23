'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Shield, CheckCircle, FileText, Zap, ArrowRight, Github, Twitter } from 'lucide-react'

export default function HomePage() {
    const [email, setEmail] = useState('')

    const features = [
        {
            icon: <Shield className="w-8 h-8" />,
            title: 'Cryptographic Verification',
            description: 'Verify transaction integrity using Merkle proofs and SHA-256 hashing'
        },
        {
            icon: <CheckCircle className="w-8 h-8" />,
            title: 'Real-time Validation',
            description: 'Instant verification of transaction status and confirmations'
        },
        {
            icon: <FileText className="w-8 h-8" />,
            title: 'Professional Certificates',
            description: 'Download PDF certificates with optional digital signatures'
        },
        {
            icon: <Zap className="w-8 h-8" />,
            title: 'AI-Powered Analysis',
            description: 'Automated risk detection and transaction analysis'
        }
    ]

    return (
        <div className="min-h-screen">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 glass-effect">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-2">
                            <Shield className="w-8 h-8 text-solana-purple" />
                            <span className="text-xl font-bold gradient-text">Solanabeacon</span>
                        </div>
                        <div className="hidden md:flex items-center space-x-8">
                            <Link href="#features" className="text-gray-300 hover:text-white transition">
                                Features
                            </Link>
                            <Link href="#how-it-works" className="text-gray-300 hover:text-white transition">
                                How It Works
                            </Link>
                            <Link href="#pricing" className="text-gray-300 hover:text-white transition">
                                Pricing
                            </Link>
                            <Link href="/register" className="text-gray-300 hover:text-white transition">
                                Register
                            </Link>
                            <Link href="/verify" className="btn-primary">
                                Verify Transaction
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-4">
                <div className="max-w-7xl mx-auto text-center">
                    <div className="animate-float mb-8">
                        <Shield className="w-24 h-24 mx-auto text-solana-purple" />
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold mb-6">
                        Verify Solana Transactions
                        <br />
                        <span className="gradient-text">With Cryptographic Proof</span>
                    </h1>
                    <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
                        Professional blockchain transaction verification using Merkle proofs.
                        Perfect for audits, legal compliance, and security verification.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/verify" className="btn-primary inline-flex items-center justify-center">
                            Start Verification
                            <ArrowRight className="ml-2 w-5 h-5" />
                        </Link>
                        <a href="#how-it-works" className="btn-secondary inline-flex items-center justify-center">
                            Learn More
                        </a>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
                        <div className="glass-effect p-6 rounded-2xl">
                            <div className="text-4xl font-bold gradient-text mb-2">100%</div>
                            <div className="text-gray-400">Cryptographically Verified</div>
                        </div>
                        <div className="glass-effect p-6 rounded-2xl">
                            <div className="text-4xl font-bold gradient-text mb-2">&lt;500ms</div>
                            <div className="text-gray-400">Average Response Time</div>
                        </div>
                        <div className="glass-effect p-6 rounded-2xl">
                            <div className="text-4xl font-bold gradient-text mb-2">24/7</div>
                            <div className="text-gray-400">Automated Verification</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-4xl font-bold text-center mb-4">
                        <span className="gradient-text">Powerful Features</span>
                    </h2>
                    <p className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">
                        Everything you need to verify and validate Solana blockchain transactions
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, index) => (
                            <div key={index} className="glass-effect p-6 rounded-2xl hover:glow-effect transition-all duration-300">
                                <div className="text-solana-purple mb-4">{feature.icon}</div>
                                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                                <p className="text-gray-400">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="py-20 px-4 bg-black/20">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-4xl font-bold text-center mb-12">
                        <span className="gradient-text">How It Works</span>
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-16 h-16 rounded-full bg-solana-purple/20 flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl font-bold text-solana-purple">1</span>
                            </div>
                            <h3 className="text-xl font-bold mb-2">Enter Transaction</h3>
                            <p className="text-gray-400">
                                Paste your Solana transaction signature to begin verification
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 rounded-full bg-solana-purple/20 flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl font-bold text-solana-purple">2</span>
                            </div>
                            <h3 className="text-xl font-bold mb-2">Cryptographic Verification</h3>
                            <p className="text-gray-400">
                                Our system generates and validates Merkle proofs automatically
                            </p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 rounded-full bg-solana-purple/20 flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl font-bold text-solana-purple">3</span>
                            </div>
                            <h3 className="text-xl font-bold mb-2">Download Certificate</h3>
                            <p className="text-gray-400">
                                Get a professional PDF certificate with verification results
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="py-20 px-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-4xl font-bold text-center mb-12">
                        <span className="gradient-text">Simple Pricing</span>
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <div className="glass-effect p-8 rounded-2xl">
                            <h3 className="text-2xl font-bold mb-4">Free</h3>
                            <div className="text-4xl font-bold mb-6">$0</div>
                            <ul className="space-y-3 mb-8">
                                <li className="flex items-center">
                                    <CheckCircle className="w-5 h-5 text-solana-green mr-2" />
                                    <span>Transaction verification</span>
                                </li>
                                <li className="flex items-center">
                                    <CheckCircle className="w-5 h-5 text-solana-green mr-2" />
                                    <span>Merkle proof generation</span>
                                </li>
                                <li className="flex items-center">
                                    <CheckCircle className="w-5 h-5 text-solana-green mr-2" />
                                    <span>Basic PDF certificate</span>
                                </li>
                            </ul>
                            <Link href="/verify" className="btn-secondary w-full block text-center">
                                Start Free
                            </Link>
                        </div>

                        <div className="glass-effect p-8 rounded-2xl border-2 border-solana-purple relative">
                            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-solana-purple px-4 py-1 rounded-full text-sm font-bold">
                                POPULAR
                            </div>
                            <h3 className="text-2xl font-bold mb-4">Premium</h3>
                            <div className="text-4xl font-bold mb-6">
                                $0.50 - $2.00
                                <span className="text-lg text-gray-400">/verification</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                <li className="flex items-center">
                                    <CheckCircle className="w-5 h-5 text-solana-green mr-2" />
                                    <span>Everything in Free</span>
                                </li>
                                <li className="flex items-center">
                                    <CheckCircle className="w-5 h-5 text-solana-green mr-2" />
                                    <span>Digitally signed PDF</span>
                                </li>
                                <li className="flex items-center">
                                    <CheckCircle className="w-5 h-5 text-solana-green mr-2" />
                                    <span>RFC 3161 timestamp</span>
                                </li>
                                <li className="flex items-center">
                                    <CheckCircle className="w-5 h-5 text-solana-green mr-2" />
                                    <span>AI-powered analysis</span>
                                </li>
                            </ul>
                            <Link href="/premium" className="btn-primary w-full block text-center">
                                Get Premium
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4">
                <div className="max-w-4xl mx-auto text-center glass-effect p-12 rounded-2xl">
                    <h2 className="text-4xl font-bold mb-4">
                        Ready to Verify Your Transactions?
                    </h2>
                    <p className="text-gray-400 mb-8">
                        Start verifying Solana transactions with cryptographic proof today
                    </p>
                    <Link href="/verify" className="btn-primary inline-flex items-center">
                        Start Verification
                        <ArrowRight className="ml-2 w-5 h-5" />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-4 border-t border-white/10">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <div className="flex items-center space-x-2 mb-4">
                                <Shield className="w-6 h-6 text-solana-purple" />
                                <span className="font-bold">Solanabeacon</span>
                            </div>
                            <p className="text-gray-400 text-sm">
                                Professional blockchain transaction verification for Solana
                            </p>
                        </div>

                        <div>
                            <h4 className="font-bold mb-4">Product</h4>
                            <ul className="space-y-2 text-gray-400 text-sm">
                                <li><Link href="/verify" className="hover:text-white transition">Verify</Link></li>
                                <li><Link href="#features" className="hover:text-white transition">Features</Link></li>
                                <li><Link href="#pricing" className="hover:text-white transition">Pricing</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-bold mb-4">Resources</h4>
                            <ul className="space-y-2 text-gray-400 text-sm">
                                <li><a href="#" className="hover:text-white transition">Documentation</a></li>
                                <li><Link href="/api-docs" className="hover:text-white transition">API</Link></li>
                                <li><a href="#" className="hover:text-white transition">Support</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-bold mb-4">Connect</h4>
                            <div className="flex space-x-4">
                                <a href="#" className="text-gray-400 hover:text-white transition">
                                    <Twitter className="w-5 h-5" />
                                </a>
                                <a href="#" className="text-gray-400 hover:text-white transition">
                                    <Github className="w-5 h-5" />
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-white/10 pt-8 text-center text-gray-400 text-sm">
                        <p>&copy; 2024 Solanabeacon. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    )
}
