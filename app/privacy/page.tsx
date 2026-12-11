import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy · Owlbrake",
  description: "What the Owlbrake Android app and website collect, and what they never do.",
};

// Plain-words privacy policy for the Owlbrake app (also linked from the Solana dApp Store listing).
export default function Privacy() {
  return (
    <main className="wrap legal">
      <p>
        <Link href="/">← Owlbrake</Link>
      </p>
      <h1>Privacy</h1>
      <p className="legal-date">Last updated 11 December 2026</p>

      <p>
        Owlbrake has no accounts, no email sign-up, no ads and no analytics or tracking tools. This page lists everything
        the app and the website handle.
      </p>

      <h2>Stays on your phone</h2>
      <ul>
        <li>
          <strong>Phone usage</strong> (which chat and social apps you used, and when), read through Android&apos;s Usage
          access. It is analysed on the phone and never sent anywhere.
        </li>
        <li>Your settings, tilt history and pledge list, kept in the app&apos;s own storage.</li>
        <li>
          <strong>Camera:</strong> used only while you scan a token QR code. No photo or video is saved or sent.
        </li>
        <li>Reminders and tilt warnings are local notifications made on the phone.</li>
      </ul>

      <h2>Sent to the Owlbrake server</h2>
      <ul>
        <li>
          Your <strong>public wallet address</strong>, to load its trades, and any <strong>token address</strong> you
          check. The server asks the CoinGecko API about them and sends the numbers back. These are public blockchain
          data. The server keeps a short-lived copy (about a minute) to save repeat calls, and does not store them after
          that.
        </li>
        <li>
          Your IP address, briefly, to limit how many requests one device can make. Our host (Vercel) keeps standard
          request logs.
        </li>
        <li>
          If you make a pledge with sponsored fees, the pledge note (for example &quot;no trading after midnight for 7
          days&quot;) so the server can pay the network fee.
        </li>
      </ul>

      <h2>Public on Solana</h2>
      <p>
        Pledges, pledge results and witness signatures are Solana transactions. Anything written on a blockchain is
        public and permanent, and Owlbrake cannot delete it. Pledges never include your phone data.
      </p>

      <h2>Your wallet</h2>
      <p>
        Owlbrake connects through Mobile Wallet Adapter. It never sees your private key or recovery phrase, and every
        transaction is shown in your wallet for you to approve or reject.
      </p>

      <h2>Deleting your data</h2>
      <p>
        Settings → Delete everything on this phone removes all Owlbrake data from your phone. Uninstalling the app does the same.
      </p>

      <h2>Contact</h2>
      <p>
        Questions: open an issue at <a href="https://github.com/zaxcoraider/owlbrake/issues">github.com/zaxcoraider/owlbrake</a>.
      </p>
    </main>
  );
}
