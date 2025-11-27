"use client";

import { BountyView } from "@/lib/services/bounty-service";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { chainBountyAbi } from "@/lib/abi/chainBounty";
import { chainBountyAddress } from "@/lib/blockchain";
import { useWriteContract } from "wagmi";

type Props = {
  initialBounties: BountyView[];
  protocolFee: number;
};

export function AdminConsole({ initialBounties, protocolFee }: Props) {
  const { writeContractAsync } = useWriteContract();
  const [fee, setFee] = useState(protocolFee);
  const [recipient, setRecipient] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const totalEscrow = initialBounties.reduce(
    (acc, bounty) => acc + Number(bounty.remainingFunds),
    0
  );

  const updateFee = async () => {
    if (!chainBountyAddress) return;
    try {
      setStatus("Updating fee...");
      await writeContractAsync({
        abi: chainBountyAbi,
        address: chainBountyAddress,
        functionName: "setProtocolFeeBps",
        args: [fee],
      });
      setStatus("Protocol fee updated.");
    } catch (err) {
      console.error(err);
      setStatus("Failed to update fee.");
    }
  };

  const updateRecipient = async () => {
    if (!chainBountyAddress) return;
    try {
      setStatus("Updating fee recipient...");
      await writeContractAsync({
        abi: chainBountyAbi,
        address: chainBountyAddress,
        functionName: "setFeeRecipient",
        args: [recipient],
      });
      setStatus("Recipient updated.");
    } catch (err) {
      console.error(err);
      setStatus("Failed to update recipient.");
    }
  };

  return (
    <section className="px-4 pb-24">
      <div className="mx-auto max-w-5xl space-y-10">
        <div className="grid gap-4 md:grid-cols-3">
          <Stat label="Total escrow" value={`${totalEscrow.toFixed(1)} tokens`} />
          <Stat label="Live programs" value={initialBounties.length} />
          <Stat label="Protocol fee" value={`${protocolFee / 100}%`} />
        </div>

        <div className="glass space-y-8 rounded-3xl p-6">
          <div>
            <h2 className="text-2xl font-semibold">Protocol parameters</h2>
            <p className="text-sm text-white/60">
              These calls require DEFAULT_ADMIN_ROLE on the ChainBounty contract.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-sm text-white/70">Protocol fee (bps)</label>
              <div className="mt-2 flex gap-3">
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={fee}
                  onChange={(e) => setFee(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
                />
                <Button onClick={updateFee}>Update</Button>
              </div>
            </div>
            <div>
              <label className="text-sm text-white/70">Fee recipient</label>
              <div className="mt-2 flex gap-3">
                <input
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="0x..."
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
                />
                <Button variant="secondary" onClick={updateRecipient}>
                  Update
                </Button>
              </div>
            </div>
          </div>
          {status && <p className="text-xs text-brand">{status}</p>}
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <p className="text-xs uppercase text-white/50">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  );
}

