import type {Metadata, Viewport} from 'next';
import type {ReactNode} from 'react';
import '../src/index.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'Selene',
  description: 'SELENE is a concept for lunar expeditions: six to twenty-eight days, one view nobody forgets — the Earth rising over the Moon.',
  openGraph: {
    title: 'Selene',
    description: 'A concept for lunar expeditions.',
    type: 'website',
    images: ['/media/og.jpg'],
  },
  twitter: {card: 'summary_large_image'},
};

export const viewport: Viewport = {themeColor: '#05070c'};

export default function RootLayout({children}: {children: ReactNode}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Display: Michroma (wide, engineered caps). Text: Manrope. Telemetry: IBM Plex Mono. */}
        <link
          href="https://fonts.googleapis.com/css2?family=Michroma&family=Manrope:wght@300..700&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <link rel="preload" as="image" href="/layers/d/sky.webp" media="(min-width: 768px)" fetchPriority="high" />
        <link rel="preload" as="image" href="/layers/m/sky.webp" media="(max-width: 767px)" fetchPriority="high" />
      </head>
      <body>{children}</body>
    </html>
  );
}
