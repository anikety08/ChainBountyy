import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/hero/hero-section";
import { listBounties } from "@/lib/services/bounty-service";
import { BountyCard } from "@/components/bounties/bounty-card";
import {
  ShieldCheck,
  Layers,
  Zap,
  Globe,
  GitBranch,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const featurePillars = [
  {
    title: "Escrow orchestrated",
    description:
      "Each bounty deploys its own Polygon vault so pools stay solvent and payouts hit wallets instantly.",
    icon: ShieldCheck,
  },
  {
    title: "Stake-to-submit",
    description:
      "Configurable staking ensures only serious reports land in your queue while honest hunters get auto-refunded.",
    icon: Layers,
  },
  {
    title: "Soulbound reputation",
    description:
      "Accepted disclosures mint non-transferable badges that double as a whitehat CV across the Polygon ecosystem.",
    icon: Zap,
  },
];

const workflow = [
  {
    label: "01",
    title: "Launch & fund",
    description:
      "Upload your scope to IPFS, set stake + review windows, and escrow ERC-20 capital in a single flow.",
  },
  {
    label: "02",
    title: "Hunters submit",
    description:
      "Hunters stake in, push repros to IPFS, and ChainBounty tracks state changes directly from the ChainBounty contract.",
  },
  {
    label: "03",
    title: "Review & resolve",
    description:
      "Teams accept, reject, or escalate with built-in payout, slash, and dispute primitives. Funds move trustlessly.",
  },
];

const assurance = [
  {
    title: "Polygon-native",
    description: "Runs on Polygon Amoy with mainnet parity. zkEVM support is in audit.",
    icon: Globe,
  },
  {
    title: "Automated workflows",
    description:
      "Studio, explorer, hunter cockpit, and admin console share a single design system.",
    icon: GitBranch,
  },
  {
    title: "Hard security",
    description:
      "No off-chain balances. All state transitions are verifiable via Viem public client.",
    icon: Lock,
  },
];

export default async function Home() {
  let preview = [] as Awaited<ReturnType<typeof listBounties>>;
  try {
    preview = await listBounties(6);
  } catch (error) {
    console.error("Unable to fetch preview bounties", error);
  }

  const totalRewards =
    preview.reduce((acc, bounty) => acc + Number(bounty.remainingFunds), 0) || 0;
  const totalRewardsLabel = preview.length
    ? `${totalRewards.toFixed(0)} ${preview[0].tokenSymbol}`
    : "0 USDC";

  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection totalBounties={preview.length} totalRewards={totalRewardsLabel} />
      <main className="space-y-20 pb-10">
        <section className="px-4">
          <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
            {featurePillars.map((feature) => (
              <div key={feature.title} className="surface-card p-6">
                <feature.icon className="h-10 w-10 text-brand" />
                <h3 className="mt-4 text-xl font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-white/70">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-4">
          <div className="mx-auto max-w-5xl rounded-3xl border border-white/5 bg-white/5 p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase text-white/50">Lifecycle</p>
                <h2 className="text-3xl font-semibold">From kickoff to payout</h2>
                <p className="text-sm text-white/60">
                  The entire pipeline is powered by the same Polygon contract.
                </p>
              </div>
              <Button variant="ghost" asChild>
                <Link href="/platform">Dive deeper</Link>
              </Button>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {workflow.map((step) => (
                <div key={step.label} className="rounded-3xl border border-white/10 p-6">
                  <span className="text-xs uppercase tracking-[0.4em] text-white/50">
                    {step.label}
                  </span>
                  <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-white/70">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4">
          <div className="mx-auto max-w-6xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase text-white/50">Live bounties</p>
                <h2 className="text-3xl font-semibold">What&apos;s on Polygon Amoy</h2>
              </div>
              <Button variant="secondary" asChild>
                <Link href="/bounties">Open explorer</Link>
              </Button>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {preview.length === 0 && (
                <div className="surface-card p-8 text-white/70">
                  No bounties indexed yet. Use the studio to launch the first one!
                </div>
              )}
              {preview.map((bounty) => (
                <BountyCard bounty={bounty} key={bounty.id} />
              ))}
            </div>
          </div>
        </section>

        <section className="px-4">
          <div className="mx-auto max-w-5xl rounded-3xl border border-white/5 bg-white/5 p-8">
            <div className="grid gap-6 md:grid-cols-3">
              {assurance.map((item) => (
                <div key={item.title}>
                  <item.icon className="h-8 w-8 text-brand" />
                  <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm text-white/70">{item.description}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/20 p-6">
              <div>
                <p className="text-sm text-white/60">
                  Ready to ship a production-grade bounty program?
                </p>
                <p className="text-xl font-semibold">
                  Deploy the ChainBounty stack on Polygon Amoy today.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/studio/create">Launch studio</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/dashboard/hunter">Hunter cockpit</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
