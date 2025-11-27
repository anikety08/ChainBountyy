import { HeroCanvas } from "./hero-canvas";
import { Button } from "../ui/button";
import Link from "next/link";

type HeroStatsProps = {
  totalBounties: number;
  totalRewards: string;
};

const heroHighlights = [
  "Funds are locked in a Polygon escrow contract until payouts are made",
  "Hunters stake a small amount so only serious reports are submitted",
  "Accepted reports increase a hunter's on-chain reputation (SBT)",
];

export function HeroSection({ totalBounties, totalRewards }: HeroStatsProps) {
  return (
    <section className="px-4 py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-8">
          <span className="chip inline-flex items-center gap-2 border-white/15 bg-white/5 text-xs text-white/70">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Runs on Polygon Amoy testnet
          </span>
          <div className="space-y-6">
            <h1 className="text-4xl font-semibold leading-tight text-white md:text-5xl">
              Launch and manage
              <span className="bg-gradient-to-r from-brand to-sky-400 bg-clip-text text-transparent">
                {" "}bug bounties on Polygon
              </span>
            </h1>
            <p className="text-lg text-white/70">
              Create a bounty, lock rewards in escrow, let hunters submit reports,
              and pay out directly on-chain - all from a single interface.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg">
              <Link href="/studio/create">Launch a bounty</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/bounties">Explore programs</Link>
            </Button>
            <Button asChild variant="ghost" size="lg" className="text-white/70 hover:text-white">
              <Link href="/platform">See platform overview</Link>
            </Button>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <ul className="space-y-3 text-sm text-white/70">
              {heroHighlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-2 gap-6 text-white">
              <div>
                <p className="text-sm uppercase text-white/60">Live bounties</p>
                <p className="text-3xl font-semibold">{totalBounties}</p>
              </div>
              <div>
                <p className="text-sm uppercase text-white/60">Escrowed rewards</p>
                <p className="text-3xl font-semibold">{totalRewards}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="surface-card relative overflow-hidden p-6">
          <div className="absolute inset-x-6 top-6 flex items-center justify-between text-xs uppercase tracking-[0.3em] text-white/40">
            <span>Realtime escrow</span>
            <span>Polygon zkEVM ready</span>
          </div>
          <div className="mt-10 rounded-3xl border border-white/5 bg-black/20 p-4">
            <HeroCanvas />
          </div>
          <div className="mt-6 space-y-4 text-sm text-white/70">
            <p className="font-mono text-xs uppercase tracking-[0.4em] text-white/50">
              Live program feed
            </p>
            <p>
              Every bounty and report renders from on-chain storage. No hidden
              databases, no manual payouts.
            </p>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4 text-xs">
              <div className="flex items-center justify-between text-white/60">
                <span>Avg. release window</span>
                <span className="text-white font-semibold">4.2 days</span>
              </div>
              <div className="flex items-center justify-between text-white/60">
                <span>Stake refund rate</span>
                <span className="text-emerald-300 font-semibold">92%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

