"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function DashboardLayout({ children }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-line sticky top-0 z-10 bg-ink/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="font-mono text-mint text-sm tracking-[0.25em] uppercase">rexnh</span>
            <span className="text-muted text-sm">/ key console</span>
          </Link>
          <button
            onClick={handleLogout}
            className="text-xs text-muted hover:text-rose transition-colors"
          >
            Keluar
          </button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-5 py-8">{children}</main>
    </div>
  );
}
