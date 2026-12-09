const APK = "https://github.com/zaxcoraider/owlbrake/releases/latest/download/owlbrake.apk";
const REPO = "https://github.com/zaxcoraider/owlbrake";

const c = {
  ink: "#0E1116",
  card: "#171B22",
  line: "#262B33",
  green: "#3FBF9B",
  amber: "#E8A33D",
  white: "#E9E7E2",
  fog: "#8B9099",
};

const points = [
  ["Insights from your real trades", "Late-night trades, revenge buys, busy days, quick flips: compared with the rest, with sample sizes. Data by CoinGecko API."],
  ["Your phone habits, kept on your phone", "Hours in Telegram, X and Discord lined up with your profit and loss. Usage data never leaves the device."],
  ["A tilt score that warns you", "Checked about every 15 minutes. When the warning signs stack up, you get a nudge to step away."],
  ["A promise signed on Solana", "Pick a 7-day cooldown rule and sign it as a memo. Owlbrake checks it against your real trades."],
];

export default function Home() {
  return (
    <main style={{ background: c.ink, color: c.white, minHeight: "100vh", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "48px 24px 64px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Owlbrake" style={{ width: 220, height: "auto" }} />

        <h1 style={{ fontSize: "clamp(32px, 6vw, 52px)", lineHeight: 1.1, margin: "40px 0 16px", fontWeight: 650 }}>
          Your phone knows when you trade badly.
          <br />
          <span style={{ color: c.green }}>Owlbrake tells you.</span>
        </h1>
        <p style={{ color: c.fog, fontSize: 18, lineHeight: 1.6, maxWidth: 620, margin: 0 }}>
          An Android app for Solana memecoin traders. It connects how you use your phone with how you actually
          trade, shows the habits that cost you money, and warns you when you are tilting.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "32px 0 12px" }}>
          <a
            href={APK}
            style={{ background: c.green, color: c.ink, padding: "14px 24px", borderRadius: 999, fontWeight: 650, textDecoration: "none" }}
          >
            Download for Android (APK)
          </a>
          <a
            href={REPO}
            style={{ border: `1px solid ${c.line}`, color: c.white, padding: "14px 24px", borderRadius: 999, textDecoration: "none" }}
          >
            Open source on GitHub
          </a>
        </div>
        <p style={{ color: c.fog, fontSize: 14, margin: 0 }}>Android app. Works with Seeker, Phantom and Solflare via Mobile Wallet Adapter.</p>

        <div style={{ display: "flex", gap: 16, margin: "48px 0", overflowX: "auto" }}>
          {["home", "insights", "pledge"].map((s) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={s} src={`/${s}.png`} alt={`Owlbrake ${s} screen`} style={{ width: 240, borderRadius: 20, border: `1px solid ${c.line}` }} />
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          {points.map(([t, d]) => (
            <div key={t} style={{ background: c.card, border: `1px solid ${c.line}`, borderRadius: 16, padding: 20 }}>
              <h2 style={{ fontSize: 17, margin: "0 0 8px" }}>{t}</h2>
              <p style={{ color: c.fog, margin: 0, lineHeight: 1.5, fontSize: 15 }}>{d}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 40, borderLeft: `3px solid ${c.amber}`, paddingLeft: 16 }}>
          <h2 style={{ fontSize: 17, margin: "0 0 8px" }}>What Owlbrake will never do</h2>
          <p style={{ color: c.fog, margin: 0, lineHeight: 1.6 }}>
            It never asks for your seed phrase or private key, never moves your funds, and never asks you to approve a
            token transfer. The only thing it asks you to sign is a short text memo with your pledge. The code is open
            for anyone to check.
          </p>
        </div>

        <p style={{ color: c.fog, fontSize: 13, marginTop: 48 }}>
          Data by{" "}
          <a href="https://www.coingecko.com/en/api" style={{ color: c.fog }}>
            CoinGecko API
          </a>
          . Built for the Long Tail hackathon on Solana, December 2026.
        </p>
      </div>
    </main>
  );
}
