"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface UserProfile {
  userId: number;
  username: string;
  roles: string[];
  activeRole: string | null;
}

export default function SelectRole() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          router.push("/login");
        } else {
          const data = await res.json();
          setProfile(data);
        }
      } catch (err) {
        setError("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [router]);

  const handleSelectRole = async (role: string) => {
    setUpdating(true);
    setError("");
    try {
      const res = await fetch("/api/auth/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to set role.");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setError("Connection error. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center font-sans">
        <p className="text-sm text-neutral-400">Loading user profile...</p>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center py-12 px-6 font-sans">
      <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="text-center mb-8">
          <span className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent tracking-wide">
            SEAPEDIA
          </span>
          <h2 className="text-xl font-bold mt-4 text-white">Pilih Active Role</h2>
          <p className="text-xs text-neutral-400 mt-1">
            Akun Anda memiliki beberapa role. Silakan pilih role aktif untuk sesi ini.
          </p>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-800 text-red-200 px-4 py-3 rounded-lg text-xs mb-6">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {profile.roles.map((role) => (
            <button
              key={role}
              onClick={() => handleSelectRole(role)}
              disabled={updating}
              className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left ${
                profile.activeRole === role
                  ? "bg-indigo-950/40 border-indigo-500 text-indigo-200"
                  : "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className="text-2xl">
                  {role === "BUYER" ? "🛒" : role === "SELLER" ? "🏪" : "🚗"}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {role === "BUYER" ? "Buyer (Pembeli)" : role === "SELLER" ? "Seller (Penjual)" : "Driver (Kurir)"}
                  </p>
                  <p className="text-xs text-neutral-400">Masuk sebagai {role.toLowerCase()}</p>
                </div>
              </div>
              {profile.activeRole === role && (
                <span className="bg-indigo-900/50 border border-indigo-800 text-indigo-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  Active
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-center mt-6 pt-6 border-t border-neutral-800/80">
          <Link href="/" className="text-xs text-neutral-500 hover:text-neutral-300 hover:underline">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
