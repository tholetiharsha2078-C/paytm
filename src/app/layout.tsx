import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Paytm Float — AI Cashflow Micro-Investing | Paytm for Business',
  description:
    'Interactive prototype of Paytm Float by Team Madhumaki: AI-powered, Soundbox-linked dynamic micro-investing inside Paytm for Business.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#002970',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[#F4F7FB] text-slate-900 antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
