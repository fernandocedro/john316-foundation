import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
export const metadata: Metadata = { title: 'John 3:16 Foundation | Faith in Action', description: 'Fé em ação: missão, cuidado e esperança para pessoas e comunidades.' };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="pt-BR"><body><Header/><main>{children}</main><Footer/></body></html>; }
