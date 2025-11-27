import { buildBountyView } from "@/lib/services/bounty-service";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { notFound } from "next/navigation";
import { BountyDetail } from "@/components/bounties/bounty-detail";

type Params = {
  params: {
    id: string;
  };
};

export default async function BountyDetailPage({ params }: Params) {
  try {
    const bounty = await buildBountyView(BigInt(params.id));
    if (!bounty.id) return notFound();

    return (
      <div className="min-h-screen">
        <Navbar />
        <BountyDetail bounty={bounty} />
        <Footer />
      </div>
    );
  } catch (error) {
    console.error("[bounty detail]", error);
    notFound();
  }
}

