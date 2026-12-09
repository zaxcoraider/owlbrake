import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Owlbrake: stop trading on tilt",
  description: "Android app for Solana memecoin traders: links phone habits with real trades, warns you when you tilt. Data by CoinGecko API.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
