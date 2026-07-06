import type { Metadata } from 'next';
import { Cinzel, Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  display: 'swap',
  weight: ['400', '600', '700', '900'],
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-cormorant',
  display: 'swap',
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Shadow Sovereign — Enter the Dark Realm',
  description:
    'An immersive cinematic dark fantasy experience. Enter the realm of the Shadow Sovereign. A world beyond the gate, where light surrenders to eternal darkness.',
  keywords: ['dark fantasy', 'cinematic', '3D experience', 'shadow sovereign', 'dungeon'],
  openGraph: {
    title: 'Shadow Sovereign — Enter the Dark Realm',
    description: 'An immersive cinematic dark fantasy web experience.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cinzel.variable} ${cormorant.variable} ${inter.variable}`}>
      <body className="bg-void text-white overflow-x-hidden antialiased">
        {children}
      </body>
    </html>
  );
}
