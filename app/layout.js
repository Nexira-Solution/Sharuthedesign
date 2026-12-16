import { DM_Serif_Display, Manrope } from 'next/font/google';
import MotionProvider from '@/components/MotionProvider';
import './globals.css';

const editorialSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const NAME = 'Sharu The Design Studio';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${NAME} | Bespoke Tailoring & Couture Studio`, template: `%s | ${NAME}` },
  description:
    'Bespoke tailoring and couture studio for men, women, and kids. Custom bridal blouses, wedding couture, tailored suits, and personalized measurements from anywhere.',
  keywords: [
    'bespoke tailoring',
    'couture studio',
    'men wear',
    'women wear',
    'kids wear',
    'wedding couture',
    'bridal blouses',
    'lehenga',
    'custom stitching',
    'Sharu The Design Studio',
  ],
  openGraph: {
    type: 'website',
    siteName: NAME,
    title: NAME,
    description: 'Bespoke tailoring and couture studio for Men, Women & Kids — custom fit from your measurements.',
    images: ['/logo-dark.png'],
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
};

export const viewport = { themeColor: '#2B0B18', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${editorialSerif.variable} ${manrope.variable}`}>
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
