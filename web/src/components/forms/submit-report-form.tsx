"use client";

import { FormEvent, useState } from "react";
import { BountyView } from "@/lib/services/bounty-service";
import { Button } from "@/components/ui/button";
import { useAccount, useWriteContract } from "wagmi";
import { chainBountyAbi } from "@/lib/abi/chainBounty";
import { chainBountyAddress } from "@/lib/blockchain";
import { parseUnits, erc20Abi } from "viem";

const severityOptions = [
  { label: "Informational", value: 0 },
  { label: "Low", value: 1 },
  { label: "Medium", value: 2 },
  { label: "High", value: 3 },
  { label: "Critical", value: 4 },
];

export function SubmitReportForm({ bounty }: { bounty: BountyView }) {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();

  const [title, setTitle] = useState("");
  const [impact, setImpact] = useState("");
  const [steps, setSteps] = useState("");
  const [severity, setSeverity] = useState(2);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isDisabled = !chainBountyAddress;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!address) {
      setError("Connect wallet to submit.");
      return;
    }
    if (!chainBountyAddress) {
      setError("Contract address missing in env.");
      return;
    }

    try {
      setStatus("Uploading to IPFS…");
      const response = await fetch("/api/pinata", {
        method: "POST",
        body: JSON.stringify({
          pinataOptions: { cidVersion: 1 },
          pinataMetadata: {
            name: `report-${bounty.id}-${title}`,
            keyvalues: {
              bountyId: bounty.id,
            },
          },
          pinataContent: {
            title,
            impact,
            steps,
            severity,
            submittedAt: new Date().toISOString(),
          },
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Pinata upload failed");
      }
      const cid = data.cid;

      const stakeAmount = parseUnits(
        bounty.minStake,
        bounty.tokenDecimals || 18
      );

      setStatus("Approving stake token…");
      await writeContractAsync({
        abi: erc20Abi,
        address: bounty.token,
        functionName: "approve",
        args: [chainBountyAddress, stakeAmount],
      });

      setStatus("Submitting on-chain report…");
      await writeContractAsync({
        abi: chainBountyAbi,
        address: chainBountyAddress,
        functionName: "submitReport",
        args: [
          {
            bountyId: BigInt(bounty.id),
            severityGuess: BigInt(severity),
            metadataURI: `ipfs://${cid}`,
          },
          stakeAmount,
        ],
      });

      setStatus("Report queued! Stake refund will trigger if accepted.");
      setTitle("");
      setImpact("");
      setSteps("");
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Unexpected error submitting report"
      );
      setStatus(null);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-xl font-semibold">Submit report</h3>
      <p className="text-sm text-white/60">
        Requires stake of {bounty.minStake} {bounty.tokenSymbol}. Stake is
        returned for valid submissions.
      </p>
      <input
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Vulnerability title"
        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-brand"
      />
      <textarea
        required
        value={impact}
        onChange={(e) => setImpact(e.target.value)}
        placeholder="Impact summary"
        className="min-h-[90px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-brand"
      />
      <textarea
        required
        value={steps}
        onChange={(e) => setSteps(e.target.value)}
        placeholder="Steps to reproduce / PoC"
        className="min-h-[120px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-brand"
      />
      <select
        value={severity}
        onChange={(e) => setSeverity(Number(e.target.value))}
        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-brand"
      >
        {severityOptions.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-night text-white"
          >
            {option.label}
          </option>
        ))}
      </select>
      <Button
        type="submit"
        className="w-full"
        disabled={isDisabled || !title || !impact || !steps}
      >
        Send report
      </Button>
      {status && <p className="text-xs text-brand">{status}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </form>
  );
}

