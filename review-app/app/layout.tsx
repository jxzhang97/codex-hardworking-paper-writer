import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '余白 — 论文逐句修改工作台',
  description: '支持逐句选择与确认的论文修改工作台。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
