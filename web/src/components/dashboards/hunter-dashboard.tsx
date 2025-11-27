"use client";

import { BountyView } from "@/lib/services/bounty-service";
import { useAccount, useWriteContract } from "wagmi";
import { useMemo, useState } from "react";
import { chainBountyAbi } from "@/lib/abi/chainBounty";
import { chainBountyAddress } from "@/lib/blockchain";
import { Button } from "@/components/ui/button";
import { BountyCard } from "../bounties/bounty-card";

type Props = {
  initialBounties: BountyView[];
};

export function HunterDashboard({ initialBounties }: Props) {
  const { address, isConnected } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const [status, setStatus] = useState<string | null>(null);

  const myReports = useMemo(() => {
    if (!address) return [];
    return initialBounties.flatMap((bounty) =>
      bounty.reports
        .filter(
          (report) => report.reporter.toLowerCase() === address.toLowerCase()
        )
        .map((report) => ({
          ...report,
          bounty,
        }))
    );
  }, [address, initialBounties]);

  const acceptedCount = myReports.filter((r) => r.status === 1).length;
  const pendingCount = myReports.filter((r) => r.status === 0).length;

  const handleEscalate = async (reportId: number) => {
    if (!chainBountyAddress) return;
    try {
      setStatus("Escalating dispute...");
      await writeContractAsync({
        abi: chainBountyAbi,
        address: chainBountyAddress,
        functionName: "escalateReport",
        args: [BigInt(reportId)],
      });
      setStatus("Escalation transaction submitted.");
    } catch (err) {
      console.error(err);
      setStatus("Failed to escalate—check console for details.");
    }
  };

  return (
    <section className="px-4 pb-20">
      <div className="mx-auto max-w-6xl space-y-8">
        {!isConnected && (
          <div className="rounded-3xl border border-dashed border-white/20 p-8 text-center text-white/70">
            Connect your wallet to hydrate this dashboard.
          </div>
        )}

        {isConnected && (
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Total submissions" value={myReports.length} />
            <StatCard label="Accepted" value={acceptedCount} />
            <StatCard label="Pending" value={pendingCount} />
          </div>
        )}

        {isConnected && (
          <div className="glass rounded-3xl p-6">
            <h2 className="text-2xl font-semibold">My submissions</h2>
            <div className="mt-6 space-y-4">
              {myReports.length === 0 && (
                <p className="rounded-2xl border border-dashed border-white/20 p-6 text-white/60">
                  No on-chain submissions found. Ship your first repro and climb the
                  Polygon reputation ladder.
                </p>
              )}
              {myReports.map((report) => (
                <div
                  key={report.id}
                  className="rounded-2xl border border-white/10 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-white/70">
                    <span>
                      Report #{report.id} • {reportStatus(report.status)}
                    </span>
                    {report.status === 0 && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleEscalate(report.id)}
                      >
                        Escalate
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-white/50">
                    Bounty #{report.bounty.id} • Submitted{" "}
                    {new Date(report.submittedAt * 1000).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
            {status && <p className="mt-4 text-xs text-brand">{status}</p>}
          </div>
        )}

        <div>
          <h2 className="text-2xl font-semibold">Suggested bounty pools</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {initialBounties.slice(0, 4).map((bounty) => (
              <BountyCard key={bounty.id} bounty={bounty} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <p className="text-xs uppercase text-white/50">{label}</p>
      <p className="mt-2 text-3xl font-semibold">{value}</p>
    </div>
  );
}

function reportStatus(status: number) {
  switch (status) {
    case 0:
      return "Pending";
    case 1:
      return "Accepted";
    case 2:
      return "Rejected";
    case 3:
      return "Disputed";
    default:
      return "Resolved";
  }
}

