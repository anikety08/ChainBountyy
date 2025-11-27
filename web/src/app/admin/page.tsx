import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { listBounties } from "@/lib/services/bounty-service";
import { publicClient, chainBountyAddress } from "@/lib/blockchain";
import { chainBountyAbi } from "@/lib/abi/chainBounty";
import { AdminConsole } from "@/components/dashboards/admin-console";

export default async function AdminPage() {
  const bounties = await listBounties(100);
  let protocolFee = 0;
  try {
    if (chainBountyAddress) {
      protocolFee = Number(
        await publicClient.readContract({
          address: chainBountyAddress,
          abi: chainBountyAbi,
          functionName: "protocolFeeBps",
        })
      );
    }
  } catch (error) {
    console.error("Failed to read protocol fee", error);
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs uppercase text-white/60">Protocol</p>
          <h1 className="text-4xl font-semibold">Govern the rails</h1>
          <p className="text-white/70">
            DAO / core team controls slashing, fees, and dispute queues from here.
          </p>
        </div>
      </section>
      <AdminConsole initialBounties={bounties} protocolFee={protocolFee} />
      <Footer />
    </div>
  );
}

