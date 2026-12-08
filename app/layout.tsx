import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import WalletProviders from "@/components/WalletProviders";
import "./globals.css";

const serif = Fraunces({ variable: "--font-serif", subsets: ["latin"] });
const sans = Inter({ variable: "--font-sans-ui", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-mono-num", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Lossmint: close the year on your dead coins",
  description:
    "Sell what still sells, burn the rest, get your SOL back, and keep a loss report. Solana. Data by CoinGecko API.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <WalletProviders>{children}</WalletProviders>
      </body>
    </html>
  );
}
