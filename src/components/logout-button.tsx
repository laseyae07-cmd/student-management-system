"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export function LogoutButton({ dark = false }: { dark?: boolean }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
        dark
          ? "border-white/20 text-white/85 hover:bg-white/10 hover:text-white focus-visible:outline-marigold-400"
          : "border-line bg-white text-ink hover:bg-paper focus-visible:outline-brand-600"
      }`}
    >
      <LogOut className="size-4" aria-hidden />
      Log out
    </button>
  );
}
