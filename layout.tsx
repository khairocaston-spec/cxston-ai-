import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'CXSTON AI — Your AI workspace',
  description: 'A multi-model AI chat workspace powered by OpenRouter.'
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
