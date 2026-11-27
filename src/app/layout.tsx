import type { Metadata, Viewport } from 'next';
import './globals.css';
import { DataProvider } from '@/lib/data/store';
import { Shell } from '@/components/shell';

export const metadata: Metadata = {
  title: { default: 'FORM. — Your style, figured out.', template: '%s · FORM.' },
  description: 'FORM knows what you own, understands your style, follows what’s happening in fashion and helps you decide what to wear and buy.',
  applicationName: 'FORM.',
};
export const viewport: Viewport = { themeColor: '#F7F6F2', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23252622'/%3E%3Ctext x='50%25' y='56%25' text-anchor='middle' dominant-baseline='middle' font-family='Georgia' font-size='38' fill='%23F7F6F2'%3EF.%3C/text%3E%3C/svg%3E" />
      </head>
      <body>
        <DataProvider>
          <Shell>{children}</Shell>
        </DataProvider>
      </body>
    </html>
  );
}
