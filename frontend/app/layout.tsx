import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Solana Beacon - Blockchain Transaction Verification',
    description: 'Professional blockchain transaction verification with cryptographic Merkle proofs for Solana. Verify transaction integrity with AI-powered analysis and downloadable certificates.',
    keywords: 'solana, blockchain, verification, merkle proof, cryptocurrency, transaction, audit, security',
    authors: [{ name: 'Solana Beacon Team' }],
    openGraph: {
        title: 'Solana Beacon - Blockchain Transaction Verification',
        description: 'Verify Solana transactions with cryptographic Merkle proofs',
        url: 'https://solanabeacon.com',
        siteName: 'Solana Beacon',
        images: [
            {
                url: '/og-image.png',
                width: 1200,
                height: 630,
            },
        ],
        locale: 'en_US',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Solana Beacon - Blockchain Transaction Verification',
        description: 'Verify Solana transactions with cryptographic Merkle proofs',
        images: ['/og-image.png'],
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <head>
                <link rel="icon" href="/favicon.ico" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            </head>
            <body className={inter.className}>
                <div className="min-h-screen bg-gradient-to-br from-solana-dark to-solana-light">
                    {children}
                </div>
            </body>
        </html>
    )
}
