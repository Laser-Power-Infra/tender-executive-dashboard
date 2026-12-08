import type { Metadata } from "next";
import { Geist_Mono, Manrope, Noto_Sans } from "next/font/google";
import "./v3.css";
import { Providers } from "@/components/v2/providers";
import { AppShell } from "@/components/v3/shell/app-shell";

const notoSans = Noto_Sans({ variable: "--font-noto", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
// The variable name v2.css reads for identifiers.
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Tender Executive",
  description: "Find, decide, prepare and track tenders",
};

/** Root layout of the new design. Its own document: nothing here reaches a v2 page. */
export default function V3RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${notoSans.variable} ${manrope.variable} ${geistMono.variable}`}>
      <head>
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
