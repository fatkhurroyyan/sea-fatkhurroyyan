"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface NavbarProps {
  user: {
    userId: number;
    username: string;
    roles: string[];
    activeRole: string | null;
  } | null;
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      const stored = localStorage.getItem("seapedia_cart");
      if (stored) {
        try {
          const items = JSON.parse(stored);
          const totalQty = items.reduce((sum: number, item: any) => sum + item.quantity, 0);
          setCartCount(totalQty);
        } catch (e) {
          setCartCount(0);
        }
      } else {
        setCartCount(0);
      }
    };

    updateCount();
    window.addEventListener("seapedia_cart_updated", updateCount);
    window.addEventListener("storage", updateCount);
    return () => {
      window.removeEventListener("seapedia_cart_updated", updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        router.refresh();
        router.push("/");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (role: string) => {
    try {
      const res = await fetch("/api/auth/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        router.refresh();
        setDropdownOpen(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <nav className="bg-neutral-900 border-b border-neutral-800 text-neutral-100 py-4 px-6 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent tracking-wide">
            SEAPEDIA
          </span>
          <span className="text-[10px] bg-blue-900 text-blue-200 font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
            Academy
          </span>
        </Link>

        {/* Links */}
        <div className="flex items-center space-x-6">
          <Link href="/" className="hover:text-blue-400 transition-colors text-sm font-medium">
            Home
          </Link>
          <Link href="/#products" className="hover:text-blue-400 transition-colors text-sm font-medium">
            Products
          </Link>
          <Link href="/#reviews" className="hover:text-blue-400 transition-colors text-sm font-medium">
            Reviews
          </Link>
          <Link href="/cart" className="hover:text-blue-400 transition-colors text-sm font-medium flex items-center gap-1.5">
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="bg-blue-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* User Section */}
          {user ? (
            <div className="relative flex items-center space-x-4">
              {/* Active Role Label */}
              {user.activeRole && (
                <span className="text-xs bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold px-3 py-1 rounded-md">
                  Active: {user.activeRole}
                </span>
              )}

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 bg-neutral-800 hover:bg-neutral-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none"
                >
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full inline-block mr-1"></span>
                  <span>{user.username}</span>
                  <svg
                    className={`w-4 h-4 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-neutral-800 border border-neutral-700 rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2 border-b border-neutral-700">
                      <p className="text-xs text-neutral-400">Signed in as</p>
                      <p className="text-sm font-semibold truncate text-white">{user.username}</p>
                    </div>

                    {/* Switch Roles Section */}
                    {user.roles.length > 1 && (
                      <div className="px-4 py-2 border-b border-neutral-700">
                        <p className="text-xs text-neutral-400 font-medium mb-1">Switch Active Role</p>
                        <div className="flex flex-col space-y-1">
                          {user.roles.map((role) => (
                            <button
                              key={role}
                              onClick={() => handleRoleChange(role)}
                              disabled={user.activeRole === role}
                              className={`text-left text-xs px-2 py-1.5 rounded-md w-full transition-colors ${
                                user.activeRole === role
                                  ? "bg-indigo-900 text-indigo-200 font-semibold"
                                  : "hover:bg-neutral-700 text-neutral-300"
                              }`}
                            >
                              {role}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Links */}
                    <Link
                      href={user.activeRole ? `/dashboard/${user.activeRole.toLowerCase()}` : "/select-role"}
                      className="block px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-700 hover:text-white transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      My Dashboard
                    </Link>

                    {/* Logout */}
                    <button
                      onClick={handleLogout}
                      disabled={loading}
                      className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-neutral-700 transition-colors"
                    >
                      {loading ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                href="/login"
                className="text-sm font-medium hover:text-white text-neutral-300 hover:bg-neutral-800 px-4 py-2 rounded-lg transition-all"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="text-sm font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2 rounded-lg shadow-lg hover:shadow-blue-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
