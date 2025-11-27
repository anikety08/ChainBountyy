"use client";

import { BountyView } from "@/lib/services/bounty-service";
import Link from "next/link";
import { motion } from "framer-motion";

type Props = {
  bounty: BountyView;
};

const statusLabels = ["Active", "Paused", "Closed"];
const statusColors = ["text-emerald-300", "text-amber-300", "text-white/50"];

export function BountyCard({ bounty }: Props) {
  const statusIndex = Number(bounty.status);
  const statusLabel = statusLabels[statusIndex] ?? "Archived";
  const statusColor = statusColors[statusIndex] ?? "text-white/60";
  const deadlineDate = new Date(bounty.deadline * 1000);
  const rewardMatrix = bounty.metadata?.rewardMatrix ?? [];
  const minRewardTier = rewardMatrix[rewardMatrix.length - 1];
  const minReward = minRewardTier?.amount ?? "Flexible";

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="surface-card flex h-full flex-col p-6"
    >
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-white/40">
        <span>#{bounty.id}</span>
        <span className={statusColor}>{statusLabel}</span>
      </div>
      <h3 className="mt-4 text-2xl font-semibold text-white">
        {bounty.metadata?.projectName ?? "Unnamed Program"}
      </h3>
      <p className="mt-2 text-sm text-white/70 line-clamp-3">
        {bounty.metadata?.shortDescription ??
          "Scope lives on IPFS. Connect your wallet to decrypt private annexes."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/70">
        <span className="chip border-white/10 bg-white/5 text-white/70">
          Pool {bounty.remainingFunds} {bounty.tokenSymbol}
        </span>
        <span className="chip border-white/10 bg-white/5 text-white/70">
          Stake {bounty.minStake} {bounty.tokenSymbol}
        </span>
        <span className="chip border-white/10 bg-white/5 text-white/70">
          Reports {bounty.reports.length}
        </span>
      </div>
      <div className="mt-6 flex items-center justify-between text-sm text-white/70">
        <div>
          <p className="text-xs uppercase text-white/50">Deadline</p>
          <p className="font-semibold">
            {deadlineDate.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase text-white/50">Min reward</p>
          <p className="font-semibold">{minReward}</p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between">
        <Link
          href={`/bounties/${bounty.id}`}
          className="text-sm font-medium text-brand hover:text-brand-light"
        >
          View program →
        </Link>
        <p className="text-xs text-white/50">
          Token {bounty.tokenSymbol} · {bounty.tokenDecimals} decimals
        </p>
      </div>
    </motion.article>
  );
}

