"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  Bed,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Hospital,
  LogIn,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { authService } from "@/lib/services/auth";

const authenticatedLinks = [
  { href: "/dashboard", label: "Dashboard", icon: Activity },
  { href: "/requests", label: "Request history", icon: ClipboardList },
  { href: "/availability", label: "Availability", icon: Bed },
  { href: "/profile", label: "Hospital profile", icon: UserRound },
];

export function AppShell({
  children,
  isLoggedIn,
  hospitalName,
}: {
  children: React.ReactNode;
  isLoggedIn: boolean;
  hospitalName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    setCollapsed(window.localStorage.getItem("carebridge.sidebar-collapsed") === "true");
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  function toggleCollapsed() {
    setCollapsed((value) => {
      window.localStorage.setItem("carebridge.sidebar-collapsed", String(!value));
      return !value;
    });
  }

  async function logout() {
    setLogoutError("");
    try {
      await authService.signOut();
      router.replace("/");
      router.refresh();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Unable to log out. Please try again.");
    }
  }

  const links = isLoggedIn
    ? authenticatedLinks
    : [
        { href: "/login", label: "Login", icon: LogIn },
        { href: "/signup", label: "Sign up", icon: UserRound },
      ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="fixed inset-x-0 top-0 z-30 flex h-[68px] items-center justify-between border-b border-line bg-white px-4 text-ink shadow-sm sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="icon-button !text-ink md:hidden"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Link
            href="/"
            aria-label="GoldenRoute Medical Route home"
            className="rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <span className="flex items-center rounded-md bg-white px-2 py-1">
              <Image
                src="/goldenroute-medical-logo.png"
                alt="GoldenRoute Medical Route"
                width={2172}
                height={724}
                priority
                className="h-auto w-[130px] object-contain sm:w-[176px]"
              />
            </span>
          </Link>
        </div>
        <div className="flex max-w-[42%] items-center gap-2 truncate text-sm font-medium sm:max-w-[55%] sm:text-base">
          <span className="hidden h-2 w-2 shrink-0 rounded-full bg-emerald-600 sm:block" aria-hidden="true" />
          <span className="truncate">{isLoggedIn ? hospitalName : "Emergency response network"}</span>
        </div>
      </header>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-30 bg-slate-950/45 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed bottom-0 left-0 top-[68px] z-40 flex flex-col border-r border-line bg-white text-ink transition-[width,transform] duration-200 md:translate-x-0 ${
          collapsed ? "w-[76px]" : "w-[252px]"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
        aria-label="Main navigation"
      >
        <div className={`border-b border-line py-5 ${collapsed ? "px-3" : "px-5"}`}>
          <div className={`flex items-center gap-3 rounded-xl bg-primary-soft p-3 ${collapsed ? "justify-center" : ""}`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-primary">
              <Hospital size={21} aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{isLoggedIn ? hospitalName : "Welcome"}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {isLoggedIn ? "Hospital staff" : "Staff portal"}
                </span>
              </span>
            )}
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Portal pages">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={`nav-link ${active ? "nav-link-active" : ""} ${collapsed ? "justify-center px-0" : ""}`}
              >
                <Icon size={20} aria-hidden="true" />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}
          {isLoggedIn && (
            <button
              type="button"
              onClick={logout}
              title={collapsed ? "Log out" : undefined}
              className={`nav-link w-full ${collapsed ? "justify-center px-0" : ""}`}
            >
              <LogOut size={20} aria-hidden="true" />
              {!collapsed && <span>Log out</span>}
            </button>
          )}
        </nav>

        {logoutError && <p className="mx-3 mb-2 rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-800">{logoutError}</p>}
        <div className="border-t border-line p-3">
          <button
            type="button"
            onClick={toggleCollapsed}
            className="hidden w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm text-muted transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /><span>Collapse menu</span></>}
          </button>
        </div>
      </aside>

      <main className={`min-h-screen pt-[68px] transition-[margin] duration-200 ${collapsed ? "md:ml-[76px]" : "md:ml-[252px]"}`}>
        <div className="mx-auto min-h-[calc(100vh-68px)] max-w-[1440px] px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
