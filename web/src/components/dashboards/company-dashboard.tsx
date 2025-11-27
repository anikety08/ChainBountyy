"use client";

import { BountyView } from "@/lib/services/bounty-service";
import { useAccount, useWriteContract } from "wagmi";
import { useMemo, useState } from "react";
import { chainBountyAbi } from "@/lib/abi/chainBounty";
import { chainBountyAddress } from "@/lib/blockchain";
import { parseUnits } from "viem";
import { Button } from "@/components/ui/button";

type Props = {
  initialBounties: BountyView[];
};

export function CompanyDashboard({ initialBounties }: Props) {
  const { address, isConnected } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const [status, setStatus] = useState<string | null>(null);

  const ownedBounties = useMemo(() => {
    if (!address) return [];
    return initialBounties.filter(
      (bounty) => bounty.owner.toLowerCase() === address.toLowerCase()
    );
  }, [address, initialBounties]);

  const pendingReports = useMemo(() => {
    return ownedBounties.flatMap((bounty) =>
      bounty.reports
        .filter((report) => report.status === 0)
        .map((report) => ({
          ...report,
          bounty,
        }))
    );
  }, [ownedBounties]);

  const acceptSubmission = async (
    reportId: number,
    bounty: BountyView,
    severity: number
  ) => {
    if (!chainBountyAddress) return;
    const payoutHuman = window.prompt(
      "Enter payout amount in " + bounty.tokenSymbol,
      "1000"
    );
    if (!payoutHuman) return;
    try {
      setStatus("Sending accept transaction…");
      const payout = parseUnits(payoutHuman, bounty.tokenDecimals);
      await writeContractAsync({
        abi: chainBountyAbi,
        address: chainBountyAddress,
        functionName: "acceptReport",
        args: [
          BigInt(reportId),
          payout,
          BigInt(severity),
          "",
          bounty.reports.find((r) => r.id === reportId)?.metadataURI || "",
        ],
      });
      setStatus("Accepted! Funds streaming to hunter.");
    } catch (err) {
      console.error(err);
      setStatus("Accept transaction failed.");
    }
  };

  const rejectSubmission = async (reportId: number) => {
    if (!chainBountyAddress) return;
    try {
      setStatus("Rejecting report…");
      await writeContractAsync({
        abi: chainBountyAbi,
        address: chainBountyAddress,
        functionName: "rejectReport",
        args: [BigInt(reportId), 2000, ""], // 20% slash default
      });
      setStatus("Report rejected with 20% slash.");
    } catch (err) {
      console.error(err);
      setStatus("Reject transaction failed.");
    }
  };

  return (
    <section className="px-4 pb-24">
      <div className="mx-auto max-w-6xl space-y-8">
        {!isConnected && (
          <div className="rounded-3xl border border-dashed border-white/20 p-8 text-center text-white/70">
            Connect a team multisig wallet to manage programs.
          </div>
        )}

        {isConnected && (
          <>
            <div className="grid gap-4 md:grid-cols-3">
              <Stat label="Live bounties" value={ownedBounties.length} />
              <Stat label="Pending reviews" value={pendingReports.length} />
              <Stat
                label="Total escrowed"
                value={ownedBounties
                  .reduce((acc, bounty) => acc + Number(bounty.remainingFunds), 0)
                  .toFixed(0)}
              />
            </div>

            <div className="glass rounded-3xl p-6">
              <h2 className="text-2xl font-semibold">Pending reports</h2>
              <div className="mt-6 space-y-4">
                {pendingReports.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-white/20 p-6 text-white/60">
                    No pending submissions. Sip some mate ☕
                  </p>
                )}
                {pendingReports.map((report) => (
                  <div
                    key={report.id}
                    className="rounded-2xl border border-white/10 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-white/70">
                      <span>
                        Report #{report.id} • Bounty #{report.bounty.id}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            acceptSubmission(report.id, report.bounty, 3)
                          }
                        >
                          Accept & pay
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => rejectSubmission(report.id)}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-white/50">
                      Submitted {new Date(report.submittedAt * 1000).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
              {status && <p className="mt-4 text-xs text-brand">{status}</p>}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <p className="text-xs uppercase text-white/50">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  );
}

