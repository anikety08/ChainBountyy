import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { listBounties } from "@/lib/services/bounty-service";
import { CheckCircle2, Shield, Database, Code } from "lucide-react";
import Link from "next/link";

const modules = [
  {
    title: "Escrow engine",
    description:
      "ChainBounty contracts lock rewards, manage staking, and expose read-only views that hydrate the UI.",
    icon: Shield,
  },
  {
    title: "Data layer",
    description:
      "IPFS via Pinata stores briefs and reports. Viem reads on-chain structs while preserving type safety.",
    icon: Database,
  },
  {
    title: "Experience layer",
    description:
      "Next.js + Tailwind + RainbowKit provide a consistent experience for hunters, teams, and admins.",
    icon: Code,
  },
];

const readiness = [
  "Polygon Amoy + zkEVM compatible",
  "RainbowKit / WalletConnect ready",
  "E2E flows for launching, funding, submitting, and reviewing",
  "Hunter reputation aggregated via SBT",
];

export default async function PlatformPage() {
  const programs = await listBounties(5);
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="space-y-16 px-4 py-12">
        <section className="mx-auto max-w-6xl space-y-4">
          <p className="text-xs uppercase text-white/60">Platform</p>
          <h1 className="text-4xl font-semibold">Production-ready rails for bug bounties</h1>
          <p className="text-white/70">
            Every user journey—hunter, team, or admin—shares the same design language while
            sourcing truth directly from Polygon Amoy.
          </p>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
          {modules.map((module) => (
            <div key={module.title} className="surface-card p-6">
              <module.icon className="h-10 w-10 text-brand" />
              <h3 className="mt-4 text-xl font-semibold">{module.title}</h3>
              <p className="mt-2 text-sm text-white/70">{module.description}</p>
            </div>
          ))}
        </section>

        <section className="mx-auto max-w-6xl rounded-3xl border border-white/5 bg-white/5 p-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-4">
              <p className="text-xs uppercase text-white/50">State of the stack</p>
              <h2 className="text-3xl font-semibold">Designed for Polygon Amoy today</h2>
              <p className="text-white/70">
                Contracts, UI, and infra were built for the Amoy testnet so you can iterate
                quickly before promoting to mainnet.
              </p>
              <ul className="space-y-2 text-sm text-white/70">
                {readiness.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-white/10 bg-black/20 p-6">
              <p className="text-xs uppercase text-white/50">Live programs preview</p>
              <ul className="mt-4 space-y-3 text-sm">
                {programs.slice(0, 4).map((bounty) => (
                  <li
                    key={bounty.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 px-4 py-3 text-white/70"
                  >
                    <div>
                      <p className="text-white">{bounty.metadata?.projectName ?? "Program"}</p>
                      <p className="text-xs text-white/50">
                        Pool {bounty.remainingFunds} {bounty.tokenSymbol}
                      </p>
                    </div>
                    <span className="text-xs uppercase text-white/40">
                      #{bounty.id.toString().padStart(3, "0")}
                    </span>
                  </li>
                ))}
                {programs.length === 0 && (
                  <li className="rounded-2xl border border-dashed border-white/20 px-4 py-3 text-white/60">
                    No programs yet—launch one from the studio.
                  </li>
                )}
              </ul>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl rounded-3xl border border-white/5 bg-gradient-to-r from-brand/20 to-sky-500/10 p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-xs uppercase text-white/70">Move fast</p>
              <h2 className="text-3xl font-semibold">
                The fastest way to ship a bounty program on Polygon Amoy
              </h2>
              <p className="text-white/70">
                ChainBounty handles the boring parts so you can focus on triage, not tooling.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/studio/create">Launch studio</Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link href="/bounties">Browse explorer</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

