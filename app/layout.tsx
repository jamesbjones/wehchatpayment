import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WeChatPAyble | English classes, made easy',
  description: 'Book friendly English classes and pay securely with WeChat Pay.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
