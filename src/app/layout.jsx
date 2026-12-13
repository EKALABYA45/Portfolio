import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { portfolioData } from '@/data/portfolio';
import SmoothScrollProvider from '@/components/common/SmoothScrollProvider';
import CustomCursor from '@/components/common/CustomCursor';
import '@/styles/globals.scss';

const syne = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL(portfolioData.seo.url),
  title: portfolioData.seo.title,
  description: portfolioData.seo.description,
  keywords: [
    'Ekalabya Meher',
    'Full-Stack Developer',
    'Python Developer',
    'AWS Cloud',
    'Next.js Portfolio',
    'IGIT Sarang MCA',
    'Agentic AI Hackathon Winner',
  ],
  authors: [{ name: portfolioData.personal.name }],
  openGraph: {
    type: 'website',
    locale: portfolioData.seo.locale,
    url: portfolioData.seo.url,
    siteName: portfolioData.seo.siteName,
    title: portfolioData.seo.title,
    description: portfolioData.seo.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: portfolioData.seo.title,
    description: portfolioData.seo.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  themeColor: '#0B0B0F',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SmoothScrollProvider>
          <CustomCursor />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
