import Link from "next/link";
import { LocalTime } from "./_components/local-time";
import { Owl } from "./_components/owl";
import { WalletCheck } from "./_components/wallet-check";

const APK = "https://github.com/zaxcoraider/owlbrake/releases/latest/download/owlbrake.apk";
const REPO = "https://github.com/zaxcoraider/owlbrake";
const DEMO = "https://youtu.be/_ZVyM-pT2do";

const steps = [
  {
    img: "/home.png",
    title: "Connect your wallet",
    text: "Any Mobile Wallet Adapter wallet. Tested with Solflare. No account, no email.",
  },
  {
    img: "/insights.png",
    title: "See what your habits cost",
    text: "Ninety days of real swaps from CoinGecko, laid next to your phone habits. Every pattern shows its sample size.",
  },
  {
    img: "/pledge.png",
    title: "Brake, then promise",
    text: "A tilt score warns you when the signs stack up. A 7-day pledge on Solana keeps you honest.",
  },
];

export default function Home() {
  return (
    <>
      <header className="bar">
        <div className="wrap bar-in">
          <Link className="brand" href="/" aria-label="Owlbrake home">
            <Owl size={30} className="brand-owl" />
            <span>
              Owl<b>brake</b>
            </span>
          </Link>
          <LocalTime />
          <nav>
            <a href="#how">How it works</a>
            <a href="#privacy">Privacy</a>
            <a href="#demo">Demo</a>
            <a href={REPO}>GitHub</a>
            <a className="nav-cta" href={APK}>
              Download
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero wrap">
          <div className="hero-copy">
            <p className="tag">For Solana memecoin traders · Android</p>
            <h1>Your phone knows when you trade badly.</h1>
            <p className="lede">
              Owlbrake puts your phone habits next to your real trades, shows you <strong>which habits cost you money</strong>,
              and puts on the brakes before the next one.
            </p>
            <WalletCheck />
          </div>
          <div className="hero-owl" aria-hidden="true">
            <Owl size={360} />
            <p className="owl-caption">Watching the trades you make at 2am</p>
          </div>
        </section>

        <section className="wrap stats" aria-label="Owlbrake in numbers">
          <div>
            <b>+$764</b>
            <span>a real trader would have kept by skipping his costly habits</span>
          </div>
          <div>
            <b>90 days</b>
            <span>of real swaps read from the CoinGecko API</span>
          </div>
          <div>
            <b>0 bytes</b>
            <span>of phone-usage data ever sent off your phone</span>
          </div>
          <div>
            <b>$0</b>
            <span>to try it: on devnet, Owlbrake pays the fees</span>
          </div>
        </section>

        <section className="wrap section demo" id="demo">
          <a className="demo-card" href={DEMO}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/demo.jpg" alt="Owlbrake demo video on YouTube" width={1280} height={720} loading="lazy" />
            <span className="demo-play" aria-hidden="true" />
          </a>
          <div className="section-copy">
            <h2>See it in two and a half minutes.</h2>
            <p>
              A real trader&apos;s 90 days, the habits behind the losses, a pledge signed on Solana and a friend signing
              as witness. Recorded in the real app.
            </p>
            <a className="btn demo-btn" href={DEMO}>
              Watch the demo on YouTube
            </a>
          </div>
        </section>

        <section className="wrap section problem">
          <div className="section-copy">
            <h2>Bad coins don&apos;t empty wallets. Bad moments do.</h2>
            <p>
              Losses pile up after midnight, minutes after a losing sell, and after hours in Telegram call groups. Trading
              journals only see your trades. Screen-time apps only see your phone. The answer sits in between, and nobody
              puts the two together.
            </p>
          </div>
          <div className="equation">
            <div className="eq-card">
              <span className="eq-kicker">Your trades</span>
              <p>Every swap and its profit or loss, from the CoinGecko API.</p>
            </div>
            <span className="eq-op" aria-hidden="true">
              +
            </span>
            <div className="eq-card">
              <span className="eq-kicker">Your phone</span>
              <p>When Telegram, X or your wallet opens and closes. It stays on your phone.</p>
            </div>
            <span className="eq-op" aria-hidden="true">
              =
            </span>
            <div className="eq-card eq-result">
              <span className="eq-kicker">A habit, in dollars</span>
              <p className="eq-insight">On days you make 76+ trades, you lose 2.9× more per day.</p>
              <span className="eq-proof">A real result from the sample trader: 14 such days, <span className="nowrap">−$41.74</span> a day against <span className="nowrap">−$14.29</span>. Data by CoinGecko API.</span>
            </div>
          </div>
        </section>

        <section id="how" className="wrap section">
          <h2>How it works</h2>
          <ol className="steps">
            {steps.map((s, n) => (
              <li key={s.title}>
                <div className="phone">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.img} alt={`Owlbrake: ${s.title}`} loading="lazy" />
                </div>
                <span className="step-n">{n + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap section promise">
          <div className="section-copy">
            <h2>A promise you can&apos;t quietly delete.</h2>
            <p>
              Pick one rule for seven days: no trading after midnight, no revenge buys, or at most 20 trades a day. You sign it
              and it&apos;s written on Solana. From then on, your real trades decide whether you kept it.
            </p>
            <p>
              Promises hold better with someone watching. Share a link and a friend signs once with their own wallet, through
              a Solana Action. Their wallet appears on your pledge.
            </p>
          </div>
          <div className="memo">
            <span className="memo-label">A real pledge, written on Solana exactly as</span>
            <code>owlbrake:pledge:v1:no-night:7d:1796887067:tz+330</code>
            <div className="memo-row">
              <span className="memo-dot calm" /> No trading after midnight, for 7 days
            </div>
            <div className="memo-row">
              <span className="memo-dot violet" /> 1 witness · 91Vm…5RxE
            </div>
            <span className="memo-foot">
              On devnet, Owlbrake pays the fee. Your wallet only signs.{" "}
              <a href="https://explorer.solana.com/tx/4tBPK6KPS9iw1QyG2sUwVSzdSZgrzhuw9B5XBjU8Ez4wvV2dY9ZefswyfzkwzzHtLYTm8qih1VQS4Ktfs43DKkZm?cluster=devnet">
                See it on Solana
              </a>
            </span>
          </div>
        </section>

        <section id="privacy" className="wrap section privacy">
          <h2>Your phone data never leaves your phone.</h2>
          <p className="privacy-lede">
            Owlbrake asks for one sensitive thing, Android&apos;s Usage access. Here is exactly what that means.
          </p>
          <div className="facts">
            <div>
              <h3>What it reads</h3>
              <p>
                When a short list of apps opens and closes: Telegram, X, Discord, your wallets. Never your messages, contacts,
                photos or location.
              </p>
            </div>
            <div>
              <h3>Where it goes</h3>
              <p>Nowhere. Every insight is worked out on your phone. No account, no email, no tracking code.</p>
            </div>
            <div>
              <h3>What the server sees</h3>
              <p>Only your public wallet address, already public on Solana, used to fetch your trades from CoinGecko.</p>
            </div>
            <div>
              <h3>What you sign</h3>
              <p>Short notes: your pledge and its result. Owlbrake never moves your funds.</p>
            </div>
          </div>
          <p className="privacy-foot">
            Don&apos;t take our word for it: <a href={`${REPO}/tree/main/mobile/modules/usage-stats`}>read the code</a>.
          </p>
        </section>

        <section className="wrap final">
          <Owl size={120} />
          <h2>Put a brake on your 2am trades.</h2>
          <div className="final-actions">
            <a className="btn" href={APK}>
              Download for Android
            </a>
            <a className="btn ghost" href={DEMO}>
              Watch the demo
            </a>
            <a className="btn ghost" href={REPO}>
              Open source on GitHub
            </a>
          </div>
          <p className="final-note">48 MB APK. Updates install from inside the app. Connects with Mobile Wallet Adapter, tested with Solflare.</p>
        </section>
      </main>

      <footer className="foot wrap">
        <span>
          Data by <a href="https://www.coingecko.com/en/api">CoinGecko API</a>
        </span>
        <span>
          <Link href="/privacy">Privacy</Link>
        </span>
        <span>Built for Long Tail, the CoinGecko API hackathon on Solana · Seeker track · December 2026</span>
      </footer>
    </>
  );
}
