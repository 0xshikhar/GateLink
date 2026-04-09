"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AuthButton } from "@/components/AuthButton";
import { BrandMark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/policies", label: "Policies" },
  { href: "/policies/create", label: "Build policy" },
  { href: "/audit", label: "Audit" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 shadow-[0_0_40px_rgba(56,189,248,0.15)]">
            <BrandMark className="h-6 w-6" />
          </div>
          <div className="leading-tight">
            <p className="text-[0.65rem] uppercase tracking-[0.3em] text-white/45">X Layer hackathon</p>
            <p className="text-base font-semibold text-white">Policy Gate</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 lg:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition",
                  active
                    ? "bg-white text-slate-950"
                    : "text-white/70 hover:bg-white/8 hover:text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-[0.65rem] uppercase tracking-[0.28em] text-emerald-100 sm:block">
            X Layer native
          </div>
          <AuthButton />
        </div>
      </div>
    </header>
  );
}
