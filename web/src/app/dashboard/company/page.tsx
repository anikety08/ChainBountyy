import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CompanyDashboard } from "@/components/dashboards/company-dashboard";
import { listBounties } from "@/lib/services/bounty-service";

export default async function CompanyPage() {
  const bounties = await listBounties(80);
  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs uppercase text-white/60">Teams</p>
          <h1 className="text-4xl font-semibold">Run programs like a product launch</h1>
          <p className="text-white/70">
            Review submissions, accept payouts, and pause bounties directly from your
            wallet.
          </p>
        </div>
      </section>
      <CompanyDashboard initialBounties={bounties} />
      <Footer />
    </div>
  );
}

