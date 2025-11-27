import { listBounties } from "@/lib/services/bounty-service";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Suspense } from "react";
import { BountyExplorer } from "@/components/bounties/bounty-explorer";

export const dynamic = "force-dynamic";

async function ExplorerContent() {
  const bounties = await listBounties(50);
  return <BountyExplorer initialBounties={bounties} />;
}

export default function BountiesPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl space-y-4">
          <p className="text-xs uppercase text-white/60">Polygon Amoy explorer</p>
          <h1 className="text-4xl font-semibold">Every bounty in one view</h1>
          <p className="text-white/70">
            Filter Polygon-native programs, inspect escrow balances, and jump into report
            submission flows with one click.
          </p>
        </div>
      </section>
      <Suspense
        fallback={
          <div className="px-4">
            <div className="mx-auto max-w-6xl rounded-3xl border border-white/10 p-10 text-white/60">
              Loading bounties from Polygon Amoy...
            </div>
          </div>
        }
      >
        <ExplorerContent />
      </Suspense>
      <Footer />
    </div>
  );
}

