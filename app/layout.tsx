import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", style: ["normal", "italic"] });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

const description =
  "Android app for Solana memecoin traders. Links your phone habits with your real trades, shows which habits cost you money, and puts on the brakes before the next one. Data by CoinGecko API.";

export const metadata: Metadata = {
  metadataBase: new URL("https://owlbrake.app"),
  title: "Owlbrake: a calm coach for your 2am trades",
  description,
  openGraph: {
    title: "Owlbrake: a calm coach for your 2am trades",
    description,
    images: ["/witness.png"],
    url: "https://owlbrake.app",
  },
};

export const viewport: Viewport = { themeColor: "#0E1116", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
