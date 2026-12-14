import {CmsProvider} from '@/components/CmsText';
import type { Metadata } from 'next';
import './globals.css';
import {LanguageSwitcher} from '@/components/LanguageSwitcher';
import {LanguageProvider} from '@/components/Language';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
export const metadata: Metadata = { title: 'Instituto João 3:16', description: 'Fé em ação: missão, cuidado e esperança para pessoas e comunidades.' };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="pt-BR"><body><LanguageProvider><CmsProvider><Header/><main>{children}</main><Footer/><LanguageSwitcher/></CmsProvider></LanguageProvider></body></html>; }
