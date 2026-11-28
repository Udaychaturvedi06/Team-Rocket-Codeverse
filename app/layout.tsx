import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Syne, Inter, JetBrains_Mono } from "next/font/google";
import { VintageFarmPreloader } from "@/components/VintageFarmPreloader";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AgriTwin — Spoilage-Aware Mandi Intelligence",
  description:
    "Decision-support for Indian farmers: compare mandi net earnings using Agmarknet daily price snapshots, Q10 spoilage modelling, Open-Meteo temperatures, and Madhya Pradesh sample transport pooling.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <VintageFarmPreloader />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
