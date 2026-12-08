import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/logout-button";

// Wraps every page under /student with a simple top bar
export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="bg-register">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 md:px-8">
          <Link href="/student" className="rounded-lg focus-visible:outline-2 focus-visible:outline-marigold-400">
            <Brand dark />
          </Link>
          <LogoutButton dark />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-10">{children}</main>
    </div>
  );
}
