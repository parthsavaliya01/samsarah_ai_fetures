import type { Metadata } from "next";
import { DM_Sans, Geist_Mono } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Samsarah — AI Guru capability map",
  description: "The AI Guru, its specialist agents, the AI features from the SOW, the harness that runs them, and a day with the AI Guru.",
  // A pitch showcase, not a public site: keep it out of search engines.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${dmSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
