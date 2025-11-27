import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CreateBountyForm } from "@/components/forms/create-bounty-form";

export default function CreateBountyPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="px-4 py-12">
        <div className="mx-auto max-w-4xl space-y-8">
          <div>
            <p className="text-xs uppercase text-white/60">Studio</p>
            <h1 className="mt-2 text-4xl font-semibold">Launch a bounty</h1>
            <p className="text-white/70">
              Upload a Polygon escrow briefing to IPFS, define your stake rules,
              and fund the bounty with any ERC-20 on Amoy.
            </p>
          </div>
          <div className="glass rounded-3xl p-8">
            <CreateBountyForm />
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}

