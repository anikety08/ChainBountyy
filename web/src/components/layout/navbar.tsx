"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

const links = [
  { label: "Explorer", href: "/bounties" },
  { label: "Platform", href: "/platform" },
  { label: "Hunters", href: "/dashboard/hunter" },
  { label: "Teams", href: "/dashboard/company" },
  { label: "Studio", href: "/studio/create" },
];

export function Navbar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-4 z-50 px-4">
      <nav className="glass flex items-center justify-between gap-6 rounded-3xl px-5 py-3">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand/20 text-brand shadow-glow">
            CB
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-semibold tracking-tight">
              ChainBounty
            </span>
            <span className="text-xs uppercase tracking-[0.3em] text-white/50">
              Polygon Amoy
            </span>
          </div>
        </Link>

        <div className="flex flex-1 items-center justify-center gap-4 rounded-full border border-white/5 bg-white/5 px-3 py-2 text-xs md:px-4 md:py-2 md:text-sm overflow-x-auto">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm text-white/60 transition-colors hover:text-white",
                pathname.startsWith(link.href) && "text-white"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="hidden md:inline-flex text-sm text-white/70 hover:text-white"
          >
            <Link href="/platform">Why Polygon</Link>
          </Button>
          <Button variant="secondary" size="sm" asChild className="hidden md:inline-flex">
            <Link href="/studio/create">Launch bounty</Link>
          </Button>
          <ConnectButton chainStatus="icon" showBalance={false} />
        </div>
      </nav>
    </header>
  );
}

