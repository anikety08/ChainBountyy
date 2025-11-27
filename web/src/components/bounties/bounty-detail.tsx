import { BountyView } from "@/lib/services/bounty-service";
import { SubmitReportForm } from "@/components/forms/submit-report-form";
import { resolveIpfs } from "@/lib/ipfs";

export function BountyDetail({ bounty }: { bounty: BountyView }) {
  const metadata = bounty.metadata;
  const deadlineDate = new Date(bounty.deadline * 1000).toLocaleDateString();

  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="surface-card p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs uppercase tracking-[0.3em] text-white/50">
              <span>Program #{bounty.id}</span>
              <span>{deadlineDate}</span>
            </div>
            <h1 className="mt-4 text-4xl font-semibold text-white">
              {metadata?.projectName ?? "Polygon bounty"}
            </h1>
            <p className="mt-4 text-white/70">
              {metadata?.shortDescription ??
                "Metadata stored on IPFS. Connect your wallet to load the redacted sections."}
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <ProgramStat
                label="Pool"
                value={`${bounty.remainingFunds} ${bounty.tokenSymbol}`}
              />
              <ProgramStat
                label="Stake required"
                value={`${bounty.minStake} ${bounty.tokenSymbol}`}
              />
              <ProgramStat label="Reports" value={bounty.reports.length.toString()} />
            </div>
            {metadata?.contact?.email && (
              <p className="mt-6 text-sm text-white/60">
                Security contact:{" "}
                <a
                  href={`mailto:${metadata.contact.email}`}
                  className="text-brand hover:text-brand-light"
                >
                  {metadata.contact.email}
                </a>
              </p>
            )}
          </div>
          <div className="surface-card p-6">
            <SubmitReportForm bounty={bounty} />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="glass p-8">
            <h2 className="text-2xl font-semibold">Scope & reward structure</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <p className="text-xs uppercase text-white/50">Reward tiers</p>
                <ul className="mt-3 space-y-3 text-sm text-white/80">
                  {metadata?.rewardMatrix?.map((tier) => (
                    <li
                      key={tier.severity}
                      className="flex items-center justify-between rounded-2xl border border-white/10 px-4 py-3"
                    >
                      <span>{tier.severity}</span>
                      <span className="font-semibold">{tier.amount}</span>
                    </li>
                  )) ?? <li>No tiers provided.</li>}
                </ul>
              </div>
              <div className="space-y-6">
                <div>
                  <p className="text-xs uppercase text-white/50">Scope</p>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-white/80">
                    {metadata?.scope?.map((item) => (
                      <li key={item}>{item}</li>
                    )) ?? <li>Scope described in the IPFS brief.</li>}
                  </ul>
                </div>
                <div>
                  <p className="text-xs uppercase text-white/50">Rules</p>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-white/80">
                    {metadata?.rules?.map((rule) => (
                      <li key={rule}>{rule}</li>
                    )) ?? <li>Follow responsible disclosure best practices.</li>}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="glass p-8">
            <h2 className="text-2xl font-semibold">On-chain submissions</h2>
            <div className="mt-6 space-y-4">
              {bounty.reports.length === 0 && (
                <p className="rounded-2xl border border-dashed border-white/20 p-6 text-white/60">
                  No submissions yet. Be the first hunter to drop a repro.
                </p>
              )}
              {bounty.reports.map((report) => (
                <a
                  key={report.id}
                  href={resolveIpfs(report.metadataURI)}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-2xl border border-white/10 p-4 transition-colors hover:border-brand"
                >
                  <div className="flex items-center justify-between text-sm text-white/70">
                    <span>Report #{report.id}</span>
                    <span>{statusLabel(report.status)}</span>
                  </div>
                  <p className="text-xs text-white/50">
                    Submitted {new Date(report.submittedAt * 1000).toLocaleString()}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProgramStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="text-xs uppercase text-white/50">{label}</p>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
    </div>
  );
}

function statusLabel(status: number) {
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

