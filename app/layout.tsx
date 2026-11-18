import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Creator Platform · Operação em sintonia',
  description: 'Campanhas, criadores e entregas em um só espaço.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
