"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const router = useRouter();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/campgrounds?q=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="text-2xl">🏕️</span>
            <span className="text-xl font-bold text-gray-900 hidden sm:block">
              Camper&apos;s World
            </span>
          </Link>

          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center flex-1 max-w-md mx-4"
          >
            <div className="relative w-full">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search campgrounds..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
              />
              <svg
                className="absolute left-3 top-2.5 h-4 w-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </form>

          <div className="hidden sm:flex items-center gap-1">
            <NavLink href="/campgrounds">Explore</NavLink>
            <NavLink href="/campgrounds/new">Host</NavLink>
            <div className="w-px h-6 bg-gray-200 mx-2" />
            {session ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1.5">
                  <div className="w-6 h-6 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {session.user?.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {session.user?.name}
                  </span>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/campgrounds" })}
                  className="text-sm text-gray-500 hover:text-gray-900 transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <NavLink href="/login">Login</NavLink>
                <Link
                  href="/register"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm px-4 py-2 rounded-full transition font-medium"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            className="sm:hidden text-gray-600 hover:text-gray-900 p-2"
            onClick={() => setOpen(!open)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {open && (
          <div className="sm:hidden pb-4 space-y-2 border-t border-gray-100 pt-3">
            <form onSubmit={handleSearch} className="mb-3">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search campgrounds..."
                className="w-full pl-4 pr-4 py-2.5 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </form>
            <MobileLink href="/campgrounds" onClick={() => setOpen(false)}>Explore</MobileLink>
            <MobileLink href="/campgrounds/new" onClick={() => setOpen(false)}>Host a Campground</MobileLink>
            {session ? (
              <>
                <div className="px-3 py-2 text-sm text-emerald-600 font-medium">
                  👋 {session.user?.name}
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/campgrounds" })}
                  className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <MobileLink href="/login" onClick={() => setOpen(false)}>Login</MobileLink>
                <MobileLink href="/register" onClick={() => setOpen(false)}>Sign Up</MobileLink>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-full hover:bg-gray-100 transition font-medium"
    >
      {children}
    </Link>
  );
}

function MobileLink({
  href,
  children,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg font-medium"
    >
      {children}
    </Link>
  );
}
