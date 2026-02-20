import type {Metadata} from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'PCN Data Converter',
  description: 'Convert complex PCN Excel data into a simplified format.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable}`}>
      <body className="font-sans antialiased bg-[#f5f5f5] text-[#1a1a1a]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
