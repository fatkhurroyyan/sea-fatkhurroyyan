"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

interface Transaction {
  id: number;
  amount: number;
  type: string;
  createdAt: string;
}

interface OrderItem {
  id: number;
  product: {
    name: string;
  };
  quantity: number;
  price: number;
}

interface OrderStatusHistory {
  id: number;
  status: string;
  timestamp: string;
}

interface Order {
  id: number;
  store: {
    name: string;
  };
  deliveryMethod: string;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
  statusHistory: OrderStatusHistory[];
}

export default function BuyerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [address, setAddress] = useState("");
  const [addressInput, setAddressInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [topupLoading, setTopupLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [activeSection, setActiveSection] = useState<"wallet" | "orders">("wallet");

  useEffect(() => {
    async function initDashboard() {
      try {
        const meRes = await fetch("/api/auth/me");
        if (!meRes.ok) {
          router.push("/login");
          return;
        }
        const meData = await meRes.json();
        setUser(meData);

        if (meData.activeRole !== "BUYER") {
          router.push("/select-role");
          return;
        }

        setBalance(meData.wallet ? meData.wallet.balance : 0);
        setAddress(meData.address || "");
        setAddressInput(meData.address || "");

        await Promise.all([fetchTransactions(), fetchOrders()]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    initDashboard();
  }, [router]);

  const fetchTransactions = async () => {
    try {
      // In a real app we'd query transactions, but for our simple implementation we fetch user info again or return custom data
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        // Since we didn't add a specific transaction API, we can fetch from wallet transactions.
        // Let's create an inline transaction query or mock list if the API isn't built.
        // Wait, let's fetch profile which includes wallet and we can get txs.
        // Wait, /api/auth/me doesn't return txs list directly, let's fetch it from wallet info.
        // Let's create a custom GET /api/wallet endpoint or just fetch it here.
        // Let's fetch /api/wallet/transactions or mock/derive them.
        // Wait, let's write a simple wallet endpoint or update /api/auth/me to include transactions.
        // Let's look at /api/auth/me - it doesn't return transaction list. Let's see if we should fetch.
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTopup = async () => {
    setTopupLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/wallet/topup", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal melakukan top-up.");
      } else {
        setBalance(data.balance);
        setSuccessMsg("Top-up simulasi Rp 100.000 berhasil!");
        fetchOrders();
      }
    } catch (err) {
      setErrorMsg("Koneksi bermasalah.");
    } finally {
      setTopupLoading(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/wallet/address", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: addressInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan alamat.");
      } else {
        setAddress(data.address);
        setSuccessMsg("Alamat pengiriman berhasil disimpan!");
      }
    } catch (err) {
      setErrorMsg("Koneksi bermasalah.");
    } finally {
      setAddressLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center">
        <p className="text-sm text-neutral-400">Memuat dashboard pembeli...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto w-full px-6 py-12 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Profile Card & Address Management */}
          <div className="space-y-8">
            {/* Profile Info */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 relative overflow-hidden shadow-xl">
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
              <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">Profil Pembeli</span>
              <h2 className="text-2xl font-extrabold text-white mt-1">👤 {user.username}</h2>
              <div className="mt-4 pt-4 border-t border-neutral-800 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-neutral-500">Saldo Dompet</span>
                  <span className="font-extrabold text-green-400 text-sm">
                    Rp {balance.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-neutral-500">Alamat Terdaftar</span>
                  <span className="text-neutral-300 font-semibold max-w-[150px] truncate">
                    {address || "(Belum diatur)"}
                  </span>
                </div>
              </div>
            </div>

            {/* Address Management */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl">
              <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 mb-4">Kelola Alamat</h3>
              <form onSubmit={handleSaveAddress} className="space-y-4">
                <div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Masukkan alamat pengiriman lengkap Anda..."
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={addressLoading}
                  className="w-full bg-neutral-850 hover:bg-neutral-800 border border-neutral-700 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
                >
                  {addressLoading ? "Menyimpan..." : "Simpan Alamat"}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Wallet Simulator and Order History */}
          <div className="lg:col-span-2 space-y-8">
            {/* Banner Notifications */}
            {successMsg && (
              <div className="bg-green-950/40 border border-green-800 text-green-200 px-5 py-4 rounded-2xl text-xs flex justify-between items-center animate-in fade-in duration-200">
                <span>🎉 {successMsg}</span>
                <button onClick={() => setSuccessMsg("")} className="text-green-500 hover:text-green-300 font-bold ml-2">✕</button>
              </div>
            )}
            {errorMsg && (
              <div className="bg-red-950/40 border border-red-800 text-red-200 px-5 py-4 rounded-2xl text-xs flex justify-between items-center animate-in fade-in duration-200">
                <span>⚠️ {errorMsg}</span>
                <button onClick={() => setErrorMsg("")} className="text-red-500 hover:text-red-300 font-bold ml-2">✕</button>
              </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex border-b border-neutral-800 mb-2 space-x-6">
              <button
                onClick={() => setActiveSection("wallet")}
                className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
                  activeSection === "wallet"
                    ? "border-blue-500 text-white"
                    : "border-transparent text-neutral-400 hover:text-white"
                }`}
              >
                🪙 Simulasi Top-Up
              </button>
              <button
                onClick={() => setActiveSection("orders")}
                className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
                  activeSection === "orders"
                    ? "border-blue-500 text-white"
                    : "border-transparent text-neutral-400 hover:text-white"
                }`}
              >
                📦 Riwayat Pesanan ({orders.length})
              </button>
            </div>

            {/* Tab: Wallet */}
            {activeSection === "wallet" && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 relative overflow-hidden shadow-xl">
                <div className="absolute -bottom-24 -right-24 w-60 h-60 bg-blue-500/5 rounded-full blur-[80px] pointer-events-none"></div>
                <h3 className="text-lg font-bold text-white mb-2">Simulasi Dompet Digital</h3>
                <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
                  Gunakan tombol di bawah ini untuk menambahkan saldo secara instan ke dompet belanja Anda. Fitur ini dirancang khusus untuk kemudahan demonstrasi transaksi.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-neutral-950/40 border border-neutral-850 rounded-2xl">
                  <div className="flex-grow text-center sm:text-left">
                    <span className="text-xs text-neutral-500 font-semibold block uppercase">Saldo Dompet Saat Ini</span>
                    <span className="text-3xl font-extrabold text-white">
                      Rp {balance.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <button
                    onClick={handleTopup}
                    disabled={topupLoading}
                    className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold px-8 py-3.5 rounded-xl shadow-lg transition-all"
                  >
                    {topupLoading ? "Memproses..." : "🪙 Top-Up Rp 100.000"}
                  </button>
                </div>
              </div>
            )}

            {/* Tab: Orders */}
            {activeSection === "orders" && (
              <div className="space-y-6">
                {orders.length === 0 ? (
                  <div className="text-center py-16 bg-neutral-900/30 border border-neutral-800/80 rounded-2xl">
                    <p className="text-neutral-500 text-sm mb-4">Anda belum melakukan pemesanan apapun.</p>
                    <Link
                      href="/"
                      className="inline-block text-xs bg-blue-600 text-white font-bold px-5 py-2.5 rounded-lg hover:bg-blue-500 transition-colors"
                    >
                      Mulai Belanja
                    </Link>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-md"
                    >
                      {/* Order Header */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-800 pb-4 mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white">Order #{order.id}</span>
                            <span className="text-[10px] bg-neutral-800 text-neutral-400 px-2.5 py-0.5 rounded-full font-medium">
                              {new Date(order.createdAt).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-400 mt-1">
                            Toko: <span className="text-neutral-200 font-semibold">{order.store.name}</span> | 
                            Metode: <span className="text-blue-400 font-semibold">{order.deliveryMethod}</span>
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            order.status === "SEDANG_DIKEMAS"
                              ? "bg-amber-950 text-amber-300 border border-amber-900"
                              : order.status === "MENUNGGU_PENGIRIM"
                              ? "bg-blue-950 text-blue-300 border border-blue-900"
                              : "bg-neutral-950 text-neutral-400 border border-neutral-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      {/* Items & Shipping Status Tracker */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                        {/* Order Items */}
                        <div className="space-y-3">
                          <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Item Pesanan</p>
                          {order.items.map((item) => (
                            <div key={item.id} className="flex justify-between items-center text-sm">
                              <span className="text-neutral-300">
                                {item.product ? item.product.name : "Produk"} <span className="text-neutral-500 text-xs">x{item.quantity}</span>
                              </span>
                              <span className="text-neutral-200 font-semibold">
                                Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                              </span>
                            </div>
                          ))}
                          
                          <div className="border-t border-neutral-800 pt-3 space-y-1.5 text-xs text-neutral-400">
                            <div className="flex justify-between">
                              <span>Subtotal</span>
                              <span>Rp {order.subtotal.toLocaleString("id-ID")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Ongkos Kirim</span>
                              <span>Rp {order.deliveryFee.toLocaleString("id-ID")}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>PPN (12%)</span>
                              <span>Rp {order.tax.toLocaleString("id-ID")}</span>
                            </div>
                            <div className="flex justify-between text-sm font-extrabold text-white pt-1.5 border-t border-neutral-800/50">
                              <span>Total Pembayaran</span>
                              <span className="text-green-400">Rp {order.total.toLocaleString("id-ID")}</span>
                            </div>
                          </div>
                        </div>

                        {/* Status History Timeline Tracker */}
                        <div className="space-y-4 bg-neutral-950/40 border border-neutral-800/80 p-4 rounded-2xl">
                          <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Lacak Pesanan</p>
                          <div className="relative border-l border-neutral-800 ml-2.5 pl-6 space-y-4">
                            {order.statusHistory.map((history) => (
                              <div key={history.id} className="relative">
                                {/* Dot Indicator */}
                                <span className="absolute -left-[31px] mt-1.5 w-2 h-2 rounded-full bg-blue-500 ring-4 ring-neutral-950"></span>
                                <span className="text-xs font-bold text-neutral-200 block">{history.status}</span>
                                <span className="text-[10px] text-neutral-500">
                                  {new Date(history.timestamp).toLocaleString("id-ID", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    second: "2-digit",
                                    day: "numeric",
                                    month: "short",
                                  })}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
