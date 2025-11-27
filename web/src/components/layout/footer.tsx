const footerGroups = [
  {
    title: "Product",
    items: [
      { label: "Explorer", href: "/bounties" },
      { label: "Platform", href: "/platform" },
      { label: "Hunter cockpit", href: "/dashboard/hunter" },
      { label: "Launch studio", href: "/studio/create" },
    ],
  },
  {
    title: "Network",
    items: [
      { label: "Polygon Amoy", href: "https://polygon.technology" },
      { label: "RPC status", href: "https://status.polygon.technology/" },
      { label: "Viem docs", href: "https://viem.sh" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "Protocol console", href: "/admin" },
      { label: "Press kit", href: "https://polygon.technology/media-kit" },
      { label: "Security contact", href: "mailto:security@chainbounty.xyz" },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="px-4 pb-16 pt-20">
      <div className="mx-auto max-w-6xl rounded-3xl border border-white/5 bg-white/5 p-8 md:p-12">
        <div className="grid gap-10 md:grid-cols-[1.1fr_1fr_1fr_1fr]">
          <div className="space-y-4">
            <p className="text-2xl font-semibold">ChainBounty</p>
            <p className="text-sm text-white/65">
              Production-ready bug bounty rails built entirely on Polygon Amoy.
              Escrow, staking, dispute resolution and SBT reputation bundled in
              one interface.
            </p>
            <a
              className="inline-flex text-sm text-brand hover:text-brand-light"
              href="mailto:founders@chainbounty.xyz"
            >
              Say hi → founders@chainbounty.xyz
            </a>
          </div>
          {footerGroups.map((group) => (
            <div key={group.title} className="space-y-3">
              <p className="text-xs uppercase tracking-[0.3em] text-white/50">
                {group.title}
              </p>
              <ul className="space-y-2 text-sm text-white/70">
                {group.items.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target={item.href.startsWith("/") ? "_self" : "_blank"}
                      rel={item.href.startsWith("/") ? undefined : "noreferrer"}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="divider my-8" />
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-white/60">
          <span>© {year} ChainBounty. Built for builders on Polygon Amoy.</span>
          <span className="text-white/50">
            Contracts verified • Source available upon request.
          </span>
        </div>
      </div>
    </footer>
  );
}

