"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BookOpen, LayoutDashboard, Users } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/logout-button";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
];

// Wraps every page under /admin: a sidebar on big screens, a top bar on phones
export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  useEffect(() => {
    apiFetch<{ user: { email: string } }>("/api/auth/me")
      .then((data) => setEmail(data.user.email))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-register text-white md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col">
        <div className="flex items-center justify-between px-5 py-4 md:py-7">
          <Link href="/admin" className="rounded-lg focus-visible:outline-2 focus-visible:outline-marigold-400">
            <Brand dark />
          </Link>
          <div className="md:hidden">
            <LogoutButton dark />
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:pb-0" aria-label="Admin">
          {links.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-marigold-400 ${
                  active
                    ? "bg-white/10 text-white before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-marigold-400"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="size-4.5" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-white/10 p-5 md:block">
          <p className="truncate text-sm text-white/80" title={email}>
            {email || " "}
          </p>
          <p className="mb-3 text-xs text-white/50">Administrator</p>
          <LogoutButton dark />
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-10 md:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
