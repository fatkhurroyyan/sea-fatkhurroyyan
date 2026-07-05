"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  stock: number;
  storeId: number;
  storeName: string;
}

export default function CartPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliveryMethod, setDeliveryMethod] = useState<"INSTANT" | "NEXT_DAY" | "REGULAR">("REGULAR");
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    async function loadCartAndProfile() {
      try {
        const meRes = await fetch("/api/auth/me");
        if (meRes.ok) {
          const data = await meRes.json();
          setUser(data);
        }

        const storedCart = localStorage.getItem("seapedia_cart");
        if (storedCart) {
          setCart(JSON.parse(storedCart));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadCartAndProfile();
  }, []);

  const updateQuantity = (productId: number, delta: number) => {
    const updated = cart
      .map((item) => {
        if (item.productId === productId) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          if (newQty > item.stock) {
            alert(`Stok produk terbatas. Maksimal pembelian ${item.stock} unit.`);
            return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      })
      .filter(Boolean) as CartItem[];

    setCart(updated);
    localStorage.setItem("seapedia_cart", JSON.stringify(updated));
  };

  const removeItem = (productId: number) => {
    const updated = cart.filter((item) => item.productId !== productId);
    setCart(updated);
    localStorage.setItem("seapedia_cart", JSON.stringify(updated));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("seapedia_cart");
  };

  // Pricing calculations
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const deliveryFee =
    cart.length === 0
      ? 0
      : deliveryMethod === "INSTANT"
      ? 20000
      : deliveryMethod === "NEXT_DAY"
      ? 12000
      : 7000;

  const tax = Math.round(subtotal * 0.12);
  const total = subtotal + deliveryFee + tax;

  const handleCheckout = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    if (user.activeRole !== "BUYER") {
      setErrorMsg("Harap ganti peran (active role) Anda ke BUYER untuk berbelanja.");
      return;
    }

    if (!user.address) {
      setErrorMsg("Alamat pengiriman belum diatur. Harap isi di Dashboard Pembeli terlebih dahulu.");
      return;
    }

    if (user.wallet && user.wallet.balance < total) {
      setErrorMsg(
        `Saldo Anda kurang untuk checkout ini. Total belanja: Rp ${total.toLocaleString("id-ID")}`
      );
      return;
    }

    setCheckoutLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const itemsPayload = cart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: itemsPayload,
          deliveryMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal melakukan checkout.");
      } else {
        clearCart();
        setSuccessMsg("Checkout berhasil! Mengarahkan ke riwayat pesanan...");
        setTimeout(() => {
          router.push("/dashboard/buyer");
          router.refresh();
        }, 1500);
      }
    } catch (err) {
      setErrorMsg("Koneksi gagal. Silakan coba lagi.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center">
        <p className="text-sm text-neutral-400">Memuat keranjang belanja...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto w-full px-6 py-12 flex-grow">
        <h1 className="text-3xl font-extrabold text-white mb-8">🛒 Keranjang Belanja</h1>

        {successMsg && (
          <div className="bg-green-950/40 border border-green-800 text-green-200 px-5 py-4 rounded-2xl text-sm mb-6 animate-pulse">
            🎉 {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="bg-red-950/40 border border-red-800 text-red-200 px-5 py-4 rounded-2xl text-sm mb-6">
            ⚠️ {errorMsg}
          </div>
        )}

        {cart.length === 0 ? (
          <div className="text-center py-20 bg-neutral-900/30 border border-neutral-800 rounded-3xl">
            <span className="text-6xl mb-4 block">🛒</span>
            <p className="text-neutral-500 text-sm mb-6">Keranjang belanja Anda saat ini masih kosong.</p>
            <Link
              href="/"
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-colors"
            >
              Lihat Produk & Belanja
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 relative overflow-hidden">
                <span className="text-xs text-blue-400 font-bold uppercase tracking-wider mb-4 block">
                  🏪 Toko: {cart[0].storeName}
                </span>

                <div className="divide-y divide-neutral-800">
                  {cart.map((item) => (
                    <div key={item.productId} className="py-5 flex justify-between items-center gap-4 first:pt-0 last:pb-0">
                      <div>
                        <h3 className="font-bold text-white text-base">{item.name}</h3>
                        <p className="text-xs text-blue-400 font-semibold mt-1">
                          Rp {item.price.toLocaleString("id-ID")}
                        </p>
                      </div>

                      <div className="flex items-center gap-6">
                        {/* Quantity controls */}
                        <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-lg p-1">
                          <button
                            onClick={() => updateQuantity(item.productId, -1)}
                            className="text-neutral-400 hover:text-white px-2.5 py-1 text-sm font-extrabold focus:outline-none"
                          >
                            －
                          </button>
                          <span className="text-sm font-semibold text-neutral-200 w-8 text-center select-none">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.productId, 1)}
                            className="text-neutral-400 hover:text-white px-2.5 py-1 text-sm font-extrabold focus:outline-none"
                          >
                            ＋
                          </button>
                        </div>

                        {/* Remove button */}
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="text-red-500 hover:text-red-400 font-bold text-xs"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Checkout Summary */}
            <div className="space-y-6">
              {/* Courier Delivery Selector */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 mb-4">
                  Metode Pengiriman
                </h3>
                <div className="space-y-3">
                  {[
                    { key: "REGULAR", label: "Regular (2-4 Hari)", fee: 7000 },
                    { key: "NEXT_DAY", label: "Next Day (1 Hari)", fee: 12000 },
                    { key: "INSTANT", label: "Instant (3 Jam)", fee: 20000 },
                  ].map((delivery) => (
                    <button
                      key={delivery.key}
                      onClick={() => setDeliveryMethod(delivery.key as any)}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all ${
                        deliveryMethod === delivery.key
                          ? "bg-blue-950/40 border-blue-500 text-blue-300"
                          : "bg-neutral-950 border-neutral-850 text-neutral-400 hover:border-neutral-700"
                      }`}
                    >
                      <span className="text-xs font-semibold">{delivery.label}</span>
                      <span className="text-xs font-bold text-white">
                        Rp {delivery.fee.toLocaleString("id-ID")}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Order breakdown */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400 mb-4">
                  Ringkasan Belanja
                </h3>

                <div className="space-y-3 text-sm text-neutral-300">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>Rp {subtotal.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ongkos Kirim</span>
                    <span>Rp {deliveryFee.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between pb-4 border-b border-neutral-800">
                    <span>PPN (12%)</span>
                    <span>Rp {tax.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 font-extrabold text-white text-base">
                    <span>Total Pembayaran</span>
                    <span className="text-green-400">Rp {total.toLocaleString("id-ID")}</span>
                  </div>
                </div>

                {user && (
                  <div className="mt-6 pt-4 border-t border-neutral-850 text-xs text-neutral-400 space-y-1">
                    <div className="flex justify-between">
                      <span>Saldo Wallet:</span>
                      <span className={user.wallet && user.wallet.balance >= total ? "text-green-400 font-semibold" : "text-red-400 font-semibold"}>
                        Rp {user.wallet ? user.wallet.balance.toLocaleString("id-ID") : "0"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Alamat Kirim:</span>
                      <span className="text-neutral-200 truncate max-w-[150px]" title={user.address}>
                        {user.address || "(Alamat Belum Diatur)"}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleCheckout}
                  disabled={checkoutLoading || cart.length === 0}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl shadow-lg mt-6 transition-all text-sm"
                >
                  {checkoutLoading ? "Memproses Checkout..." : "Beli Sekarang"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
