import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { HunterDashboard } from "@/components/dashboards/hunter-dashboard";
import { listBounties } from "@/lib/services/bounty-service";

export default async function HunterPage() {
  const bounties = await listBounties(80);
  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs uppercase text-white/60">Hunters</p>
          <h1 className="text-4xl font-semibold">Your cockpit for Polygon bounties</h1>
          <p className="text-white/70">
            Track submissions, monitor pending reviews, and escalate stale reports with
            one click.
          </p>
        </div>
      </section>
      <HunterDashboard initialBounties={bounties} />
      <Footer />
    </div>
  );
}

