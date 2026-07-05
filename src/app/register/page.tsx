"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Register() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRoles, setSelectedRoles] = useState<string[]>(["BUYER"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRoleToggle = (role: string) => {
    if (selectedRoles.includes(role)) {
      if (selectedRoles.length > 1) {
        setSelectedRoles(selectedRoles.filter((r) => r !== role));
      }
    } else {
      setSelectedRoles([...selectedRoles, role]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Username and password are required.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          roles: selectedRoles,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        setSuccess("Registration successful! Redirecting to login page...");
        setTimeout(() => {
          router.push("/login");
        }, 1500);
      }
    } catch (err) {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center py-12 px-6 font-sans">
      <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="text-center mb-8">
          <Link href="/" className="text-3xl font-extrabold bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent tracking-wide">
            SEAPEDIA
          </Link>
          <h2 className="text-xl font-bold mt-4 text-white">Buat Akun Baru</h2>
          <p className="text-xs text-neutral-400 mt-1">Daftar untuk mulai berbelanja, berjualan, atau mengantar pesanan.</p>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-800 text-red-200 px-4 py-3 rounded-lg text-xs mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-950/50 border border-green-800 text-green-200 px-4 py-3 rounded-lg text-xs mb-6">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username unik"
              className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-blue-500 transition-colors text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password Anda"
              className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-blue-500 transition-colors text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">
              Pilih Role Akun (Bisa Pilih Lebih dari Satu)
            </label>
            <div className="grid grid-cols-3 gap-3">
              {["BUYER", "SELLER", "DRIVER"].map((role) => {
                const isActive = selectedRoles.includes(role);
                return (
                  <button
                    type="button"
                    key={role}
                    onClick={() => handleRoleToggle(role)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                      isActive
                        ? "bg-indigo-950/40 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-500/5 font-semibold"
                        : "bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700"
                    }`}
                  >
                    <span className="text-xl mb-1">
                      {role === "BUYER" ? "🛒" : role === "SELLER" ? "🏪" : "🚗"}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider">{role === "BUYER" ? "Buyer" : role === "SELLER" ? "Seller" : "Driver"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg hover:shadow-blue-500/20 disabled:opacity-50"
          >
            {loading ? "Mendaftar..." : "Daftar Akun"}
          </button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-neutral-800/80">
          <p className="text-xs text-neutral-400">
            Sudah memiliki akun?{" "}
            <Link href="/login" className="text-blue-400 font-semibold hover:underline">
              Log In disini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
