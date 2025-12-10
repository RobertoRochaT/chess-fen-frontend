import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Chess FEN Analyzer - Windows 98 Style',
  description: 'Analyze chess positions with Stockfish in Windows 98 style',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
