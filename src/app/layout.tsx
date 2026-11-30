import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/bodoni-moda/opsz-italic.css';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource-variable/inter-tight/wght.css';
import './globals.css';
import { DataProvider } from '@/lib/data/store';
import { Shell } from '@/components/shell';

export const metadata: Metadata = {
  title: { default: 'DVYZE by The Vision Club', template: '%s · DVYZE' },
  description: 'Your personal fashion dashboard. Give us your wardrobe and DVYZE handles the rest: what’s missing, what to wear, what’s trending and what’s worth buying.',
  applicationName: 'DVYZE',
};
export const viewport: Viewport = { themeColor: '#F5F4F1', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='6' fill='%231C1C1A'/%3E%3Ctext x='50%25' y='55%25' text-anchor='middle' dominant-baseline='middle' font-family='Georgia' font-size='34' fill='%23F6F4EF'%3ED%3C/text%3E%3C/svg%3E" />
      </head>
      <body>
        <div className="ambient" aria-hidden="true"><i className="a1" /><i className="a2" /><i className="a3" /><i className="a4" /></div>
        <DataProvider>
          <Shell>{children}</Shell>
        </DataProvider>
      </body>
    </html>
  );
}
