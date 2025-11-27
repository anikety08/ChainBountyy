"use client";

import { useMemo, useState } from "react";
import { BountyView } from "@/lib/services/bounty-service";
import { BountyCard } from "./bounty-card";
import { cn } from "@/lib/utils";

const statusLabels = ["Active", "Paused", "Closed"];
const sortOptions = [
  { label: "Newest first", value: "newest" },
  { label: "Largest pool", value: "pool" },
  { label: "Closest deadline", value: "deadline" },
];

type Props = {
  initialBounties: BountyView[];
};

export function BountyExplorer({ initialBounties }: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [onlyFunded, setOnlyFunded] = useState(true);

  const filtered = useMemo(() => {
    const list = initialBounties.filter((bounty) => {
      const matchesText =
        bounty.metadata?.projectName
          ?.toLowerCase()
          .includes(query.toLowerCase()) ||
        bounty.metadata?.shortDescription
          ?.toLowerCase()
          .includes(query.toLowerCase());
      const matchesStatus =
        status === "all" || Number(bounty.status).toString() === status;
      const hasFunds = !onlyFunded || Number(bounty.remainingFunds) > 0;
      return matchesText && matchesStatus && hasFunds;
    });

    return list.sort((a, b) => {
      if (sort === "pool") {
        return Number(b.remainingFunds) - Number(a.remainingFunds);
      }
      if (sort === "deadline") {
        return Number(a.deadline) - Number(b.deadline);
      }
      return Number(b.id) - Number(a.id);
    });
  }, [query, status, sort, onlyFunded, initialBounties]);

  return (
    <section className="px-4 pb-24">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="glass flex flex-col gap-4 rounded-3xl p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by project name, scope, or token..."
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none placeholder:text-white/50"
            />
            <p className="mt-2 text-xs text-white/50">
              Rendering {filtered.length} / {initialBounties.length} bounties from Polygon Amoy
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip
              label="All"
              isActive={status === "all"}
              onClick={() => setStatus("all")}
            />
            {statusLabels.map((label, idx) => (
              <FilterChip
                key={label}
                label={label}
                isActive={status === idx.toString()}
                onClick={() => setStatus(idx.toString())}
              />
            ))}
          </div>
        </div>

        <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/70">
            <button
              onClick={() => setOnlyFunded((prev) => !prev)}
              className={cn(
                "chip border-white/10 text-xs",
                onlyFunded ? "bg-brand/20 text-white" : "bg-transparent text-white/60"
              )}
            >
              {onlyFunded ? "Hiding unfunded pools" : "Show all pools"}
            </button>
            <span className="chip border-white/10 bg-white/5 text-white/60">
              {initialBounties.reduce((acc, bounty) => acc + bounty.reports.length, 0)} total reports
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {sortOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSort(option.value)}
                className={cn(
                  "rounded-2xl border px-4 py-2 text-sm transition-colors",
                  sort === option.value
                    ? "border-brand bg-brand/20 text-white"
                    : "border-white/10 text-white/70 hover:border-white/30"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((bounty) => (
            <BountyCard key={bounty.id} bounty={bounty} />
          ))}
          {filtered.length === 0 && (
            <div className="surface-card p-10 text-center text-white/70">
              Nothing matches your filters yet. Reset the filters or use the studio to
              launch the first bounty on Polygon Amoy 🚀
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function FilterChip({
  label,
  isActive,
  onClick,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-2 text-sm transition-colors",
        isActive
          ? "border-brand bg-brand/30 text-white"
          : "border-white/10 text-white/70 hover:border-white/30"
      )}
    >
      {label}
    </button>
  );
}

