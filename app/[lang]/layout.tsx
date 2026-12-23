import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Sans_Arabic } from "next/font/google";
import { content, langs, type Lang } from "@/lib/content";
import "../globals.css";

/* no metric fallbacks: a fallback sits before the Arabic face in the font list and would take its letters */
const archivo = Archivo({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-archivo", adjustFontFallback: false });
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["300", "400", "500", "600", "700"], variable: "--font-plex", adjustFontFallback: false, preload: false });

type Props = { params: Promise<{ lang: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export const viewport: Viewport = { themeColor: "#EDE7D1" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, description } = content[(await params).lang as Lang];
  return { title, description };
}

export default async function RootLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  /* class "js" keeps the page behind the opening screen until the pictures are in; the experience removes it */
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`js ${archivo.variable} ${plex.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
