import {CmsProvider} from '@/components/CmsText';
import type { Metadata } from 'next';
import './globals.css';
import {LanguageSwitcher} from '@/components/LanguageSwitcher';
import {LanguageProvider} from '@/components/Language';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import {getSiteSettings} from '@/lib/site-settings-server';export async function generateMetadata():Promise<Metadata>{const s=await getSiteSettings();return {metadataBase:new URL('https://institutojoao316.org.br'),title:s.seoTitle,description:s.seoDescription,...(s.favicon?{icons:{icon:s.favicon}}:{}),openGraph:{title:s.seoTitle,description:s.seoDescription,...(s.seoImage?{images:[s.seoImage]}:{})}}}
export default async function RootLayout({ children }: { children: React.ReactNode }) { const settings=await getSiteSettings();return <html lang="pt-BR"><body><LanguageProvider><CmsProvider><Header settings={settings}/><main>{children}</main><Footer settings={settings}/><LanguageSwitcher/></CmsProvider></LanguageProvider></body></html>; }
