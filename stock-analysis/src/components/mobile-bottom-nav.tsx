"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MOBILE_NAV } from "@/lib/brand";

function HubIcon({ active }: { active: boolean }) {
  return (
    <svg className="w-[22px] h-[22px]" fill={active ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={active ? 0 : 1.75} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );
}

function NewsIcon({ active }: { active: boolean }) {
  return (
    <svg className={`w-[22px] h-[22px] ${active ? "text-pink-300" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={active ? 2 : 1.75} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
    </svg>
  );
}

function WatchIcon({ active }: { active: boolean }) {
  return (
    <svg className="w-[22px] h-[22px]" fill={active ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

const renderIcon = (i: number, active: boolean) => {
  switch (i) {
    case 0:
      return <HubIcon active={active} />;
    case 1:
      return <NewsIcon active={active} />;
    default:
      return <WatchIcon active={active} />;
  }
};

export function MobileBottomNav() {
  const pathname = usePathname() || "/";

  return (
    <nav className="mobile-bottom-nav lg:hidden" aria-label="Pulse Terminal navigation">
      <div className="mobile-bottom-nav-inner mobile-bottom-nav-inner--three">
        {MOBILE_NAV.map((tab, i) => {
          const active =
            tab.href === "/"
              ? pathname === "/"
              : tab.match(pathname);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`mobile-tab ${active ? "mobile-tab-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <span className="mobile-tab-icon">{renderIcon(i, active)}</span>
              <span className="mobile-tab-label font-mono">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
