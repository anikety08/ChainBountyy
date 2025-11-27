"use client";

import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useAccount, useWriteContract } from "wagmi";
import { parseUnits, erc20Abi, Address } from "viem";
import { chainBountyAbi } from "@/lib/abi/chainBounty";
import { chainBountyAddress } from "@/lib/blockchain";

const defaultRewards = [
  { severity: "Critical", amount: "5000" },
  { severity: "High", amount: "3000" },
  { severity: "Medium", amount: "1500" },
  { severity: "Low", amount: "500" },
];

export function CreateBountyForm() {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();

  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [scope, setScope] = useState("");
  const [rules, setRules] = useState("");
  const [tokenAddress, setTokenAddress] = useState("");
  const [tokenDecimals, setTokenDecimals] = useState(6);
  const [minStake, setMinStake] = useState("25");
  const [budget, setBudget] = useState("10000");
  const [deadlineDays, setDeadlineDays] = useState(45);
  const [reviewWindowDays, setReviewWindowDays] = useState(5);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!address) {
      setError("Connect wallet first.");
      return;
    }
    if (!chainBountyAddress) {
      setError("Missing ChainBounty contract address.");
      return;
    }

    try {
      const metadata = {
        projectName,
        shortDescription: description,
        scope: scope.split("\n").filter(Boolean),
        rules: rules.split("\n").filter(Boolean),
        rewardMatrix: defaultRewards,
        contact: {
          email: "security@" + projectName.toLowerCase() + ".xyz",
        },
      };

      setStatus("Uploading bounty brief to Pinata…");
      const pinataRes = await fetch("/api/pinata", {
        method: "POST",
        body: JSON.stringify({
          pinataOptions: { cidVersion: 1 },
          pinataMetadata: {
            name: `bounty-${projectName}`,
          },
          pinataContent: metadata,
        }),
      });
      const pinataJson = await pinataRes.json();
      if (!pinataRes.ok) {
        throw new Error(pinataJson.error || "Pinata upload failed");
      }
      const cid = pinataJson.cid;

      const decimals = Number(tokenDecimals);
      const minStakeValue = parseUnits(minStake, decimals);
      const fundingAmount = parseUnits(budget, decimals);
      const deadlineTimestamp =
        BigInt(Math.floor(Date.now() / 1000)) + BigInt(deadlineDays * 86400);
      const reviewWindowSeconds = BigInt(reviewWindowDays * 86400);

      setStatus("Approving funding token…");
      await writeContractAsync({
        abi: erc20Abi,
        address: tokenAddress as Address,
        functionName: "approve",
        args: [chainBountyAddress, fundingAmount],
      });

      setStatus("Creating bounty on-chain…");
      await writeContractAsync({
        abi: chainBountyAbi,
        address: chainBountyAddress,
        functionName: "createBounty",
        args: [
          {
            token: tokenAddress as Address,
            minStake: minStakeValue,
            deadline: deadlineTimestamp,
            reviewWindow: reviewWindowSeconds,
            metadataURI: `ipfs://${cid}`,
          },
          fundingAmount,
        ],
      });

      setStatus("Bounty created! Indexing may take a few seconds.");
      setProjectName("");
      setDescription("");
      setScope("");
      setRules("");
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Failed to create bounty. Check console."
      );
      setStatus(null);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="text-sm text-white/70">Project name</label>
        <input
          required
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
        />
      </div>
      <div>
        <label className="text-sm text-white/70">Short description</label>
        <textarea
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-2 min-h-[100px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
        />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className="text-sm text-white/70">Scope (one per line)</label>
          <textarea
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            className="mt-2 min-h-[120px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
          />
        </div>
        <div>
          <label className="text-sm text-white/70">Rules</label>
          <textarea
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            className="mt-2 min-h-[120px] w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
          />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-sm text-white/70">Token address</label>
          <input
            required
            value={tokenAddress}
            onChange={(e) => setTokenAddress(e.target.value)}
            placeholder="0x..."
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
          />
        </div>
        <div>
          <label className="text-sm text-white/70">Token decimals</label>
          <input
            type="number"
            min={0}
            value={tokenDecimals}
            onChange={(e) => setTokenDecimals(Number(e.target.value))}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
          />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="text-sm text-white/70">Min stake</label>
          <input
            required
            value={minStake}
            onChange={(e) => setMinStake(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
          />
        </div>
        <div>
          <label className="text-sm text-white/70">Budget</label>
          <input
            required
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
          />
        </div>
        <div>
          <label className="text-sm text-white/70">Deadline (days)</label>
          <input
            type="number"
            min={7}
            value={deadlineDays}
            onChange={(e) => setDeadlineDays(Number(e.target.value))}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
          />
        </div>
      </div>
      <div>
        <label className="text-sm text-white/70">Review window days</label>
        <input
          type="number"
          min={3}
          value={reviewWindowDays}
          onChange={(e) => setReviewWindowDays(Number(e.target.value))}
          className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none"
        />
      </div>
      <Button type="submit" className="w-full">
        Launch bounty
      </Button>
      {status && <p className="text-xs text-brand">{status}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </form>
  );
}

