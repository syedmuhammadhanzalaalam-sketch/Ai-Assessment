import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EduAssess AI — Autonomous Educational Assessment Creator',
  description: 'AI-powered educational assessment creator using NVIDIA NIM models',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
