'use client'

import Link from 'next/link'
import { ArrowLeft, Code, Terminal, Copy } from 'lucide-react'
import { useState } from 'react'

export default function ApiDocsPage() {
    const [copied, setCopied] = useState('')

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        setCopied(text)
        setTimeout(() => setCopied(''), 2000)
    }

    const endpoints = [
        {
            method: 'POST',
            path: '/api/verify',
            description: 'Verify a transaction and generate Merkle proof',
            body: {
                signature: 'string (87-88 chars)'
            },
            response: {
                success: true,
                status: {
                    confirmed: true,
                    finalized: true,
                    slot: 123456789
                },
                merkleProof: {
                    root: 'hash...',
                    proof: ['hash1...', 'hash2...']
                }
            }
        },
        {
            method: 'GET',
            path: '/api/verify/:signature',
            description: 'Get verification result for a specific transaction',
            response: {
                success: true,
                status: {
                    confirmed: true,
                    finalized: true,
                    slot: 123456789
                },
                details: {
                    fee: 5000,
                    amount: 1000000
                }
            }
        }
    ]

    return (
        <div className="min-h-screen py-12 px-4">
            <nav className="max-w-7xl mx-auto mb-12">
                <Link href="/" className="inline-flex items-center text-gray-400 hover:text-white transition">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Home
                </Link>
            </nav>

            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-solana-purple/20 mb-6">
                        <Code className="w-8 h-8 text-solana-purple" />
                    </div>
                    <h1 className="text-4xl font-bold mb-4">API Documentation</h1>
                    <p className="text-xl text-gray-400">
                        Integrate Solana Beacon verification into your own applications
                    </p>
                </div>

                <div className="space-y-12">
                    {endpoints.map((endpoint, index) => (
                        <div key={index} className="glass-effect p-8 rounded-2xl">
                            <div className="flex items-center gap-4 mb-6">
                                <span className={`px-3 py-1 rounded-lg font-bold text-sm ${endpoint.method === 'POST' ? 'bg-green-500/20 text-green-500' : 'bg-blue-500/20 text-blue-500'
                                    }`}>
                                    {endpoint.method}
                                </span>
                                <h2 className="text-xl font-mono">{endpoint.path}</h2>
                            </div>

                            <p className="text-gray-300 mb-6">{endpoint.description}</p>

                            {endpoint.body && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Request Body</h3>
                                    <div className="bg-black/30 rounded-lg p-4 font-mono text-sm relative group">
                                        <pre>{JSON.stringify(endpoint.body, null, 2)}</pre>
                                        <button
                                            onClick={() => copyToClipboard(JSON.stringify(endpoint.body, null, 2))}
                                            className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 opacity-0 group-hover:opacity-100 transition"
                                        >
                                            {copied === JSON.stringify(endpoint.body, null, 2) ? <Terminal className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div>
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Response Example</h3>
                                <div className="bg-black/30 rounded-lg p-4 font-mono text-sm relative group">
                                    <pre>{JSON.stringify(endpoint.response, null, 2)}</pre>
                                    <button
                                        onClick={() => copyToClipboard(JSON.stringify(endpoint.response, null, 2))}
                                        className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 hover:bg-white/10 opacity-0 group-hover:opacity-100 transition"
                                    >
                                        {copied === JSON.stringify(endpoint.response, null, 2) ? <Terminal className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
