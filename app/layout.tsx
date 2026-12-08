import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Owlbrake API",
  description: "Backend for the Owlbrake Android app. Data by CoinGecko API.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
