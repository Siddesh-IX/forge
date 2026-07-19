import type { Metadata } from 'next';
import '@/styles/global.scss';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Forge',
  description: 'Describe it. Forge it. Ship it. The end of Sprint Zero.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
