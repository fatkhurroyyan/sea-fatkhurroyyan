"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Store {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
}

interface OrderItem {
  id: number;
  product: {
    name: string;
  };
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  buyer: {
    username: string;
    address: string | null;
  };
  deliveryMethod: string;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export default function SellerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Store Form
  const [storeName, setStoreName] = useState("");
  const [storeError, setStoreError] = useState("");

  // Product Form (Add/Edit)
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodStock, setProdStock] = useState("");
  const [productError, setProductError] = useState("");

  // Tabs
  const [activeTab, setActiveTab] = useState<"products" | "orders">("products");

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

        if (meData.activeRole !== "SELLER") {
          router.push("/select-role");
          return;
        }

        if (meData.store) {
          setStore(meData.store);
          await Promise.all([fetchProducts(), fetchOrders()]);
        }
      } catch (err) {
        console.error("Dashboard initialization failed", err);
      } finally {
        setLoading(false);
      }
    }
    initDashboard();
  }, [router]);

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products?seller=true");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders?role=SELLER");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setStoreError("");
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: storeName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStoreError(data.error || "Gagal membuat toko.");
      } else {
        setStore(data);
        await Promise.all([fetchProducts(), fetchOrders()]);
      }
    } catch (err) {
      setStoreError("Koneksi gagal.");
    }
  };

  const openAddProductModal = () => {
    setEditingProduct(null);
    setProdName("");
    setProdDesc("");
    setProdPrice("");
    setProdStock("");
    setProductError("");
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdDesc(product.description);
    setProdPrice(product.price.toString());
    setProdStock(product.stock.toString());
    setProductError("");
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductError("");

    const payload = {
      name: prodName,
      description: prodDesc,
      price: parseFloat(prodPrice),
      stock: parseInt(prodStock),
    };

    try {
      const url = editingProduct
        ? `/api/products/${editingProduct.id}`
        : "/api/products";
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setProductError(data.error || "Gagal menyimpan produk.");
      } else {
        setIsProductModalOpen(false);
        fetchProducts();
      }
    } catch (err) {
      setProductError("Koneksi bermasalah.");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus produk ini?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchProducts();
      } else {
        const data = await res.json();
        alert(data.error || "Gagal menghapus produk.");
      }
    } catch (err) {
      alert("Koneksi bermasalah.");
    }
  };

  const handleProcessOrder = async (orderId: number) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "MENUNGGU_PENGIRIM" }),
      });
      if (res.ok) {
        fetchOrders();
      } else {
        const data = await res.json();
        alert(data.error || "Gagal memproses pesanan.");
      }
    } catch (err) {
      alert("Koneksi bermasalah.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center">
        <p className="text-sm text-neutral-400">Memuat dashboard penjual...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto w-full px-6 py-12 flex-grow">
        {/* If user does not have a store */}
        {!store ? (
          <div className="max-w-md mx-auto bg-neutral-900 border border-neutral-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="text-center mb-6">
              <span className="text-5xl">🏪</span>
              <h1 className="text-2xl font-bold mt-4 text-white">Buka Toko Baru</h1>
              <p className="text-xs text-neutral-400 mt-2">
                Untuk mulai menjual produk di SEAPEDIA, daftarkan nama toko unik Anda terlebih dahulu.
              </p>
            </div>

            {storeError && (
              <div className="bg-red-950/50 border border-red-800 text-red-200 px-4 py-3 rounded-lg text-xs mb-4">
                {storeError}
              </div>
            )}

            <form onSubmit={handleCreateStore} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Nama Toko
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Toko Berkah Jaya"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-3 rounded-xl shadow-lg transition-all"
              >
                Buat Toko Sekarang
              </button>
            </form>
          </div>
        ) : (
          <div>
            {/* Store Information */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-blue-500/5 rounded-full blur-[80px] pointer-events-none"></div>
              <div>
                <span className="text-xs text-blue-400 font-semibold uppercase tracking-wider">
                  Dashboard Penjual
                </span>
                <h1 className="text-3xl font-extrabold text-white mt-1">🏪 {store.name}</h1>
                <p className="text-xs text-neutral-400 mt-2">
                  Kelola produk Anda dan proses pesanan dari pelanggan secara *realtime*.
                </p>
              </div>
              <button
                onClick={openAddProductModal}
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-xl shadow-md hover:shadow-blue-500/10 transition-all flex items-center justify-center gap-2 self-start md:self-auto"
              >
                <span>➕</span> Tambah Produk Baru
              </button>
            </div>

            {/* Dashboard Tabs */}
            <div className="flex border-b border-neutral-800 mb-8 space-x-6">
              <button
                onClick={() => setActiveTab("products")}
                className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
                  activeTab === "products"
                    ? "border-blue-500 text-white"
                    : "border-transparent text-neutral-400 hover:text-white"
                }`}
              >
                📦 Kelola Produk ({products.length})
              </button>
              <button
                onClick={() => setActiveTab("orders")}
                className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
                  activeTab === "orders"
                    ? "border-blue-500 text-white"
                    : "border-transparent text-neutral-400 hover:text-white"
                }`}
              >
                📥 Pesanan Masuk ({orders.length})
              </button>
            </div>

            {/* Tab: Products */}
            {activeTab === "products" && (
              <div>
                {products.length === 0 ? (
                  <div className="text-center py-16 bg-neutral-900/30 border border-neutral-800/80 rounded-2xl">
                    <p className="text-neutral-500 text-sm">Anda belum menambahkan produk untuk dijual.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map((prod) => (
                      <div
                        key={prod.id}
                        className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col justify-between hover:border-neutral-700 transition-colors"
                      >
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <h3 className="text-lg font-bold text-white line-clamp-1">{prod.name}</h3>
                            <span className="bg-neutral-950 text-neutral-400 px-2.5 py-1 rounded-full text-xs font-semibold">
                              Stok: {prod.stock}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-400 mb-4 line-clamp-3 leading-relaxed">
                            {prod.description}
                          </p>
                        </div>
                        <div className="pt-4 border-t border-neutral-800/80 flex justify-between items-center mt-auto">
                          <span className="text-lg font-extrabold text-blue-400">
                            Rp {prod.price.toLocaleString("id-ID")}
                          </span>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openEditProductModal(prod)}
                              className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="bg-red-950/40 hover:bg-red-900/40 border border-red-900 text-red-400 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab: Orders */}
            {activeTab === "orders" && (
              <div className="space-y-6">
                {orders.length === 0 ? (
                  <div className="text-center py-16 bg-neutral-900/30 border border-neutral-800/80 rounded-2xl">
                    <p className="text-neutral-500 text-sm">Belum ada pesanan masuk untuk toko Anda.</p>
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
                            Pembeli: <span className="text-neutral-200 font-semibold">{order.buyer.username}</span> | 
                            Kurir: <span className="text-blue-400 font-semibold">{order.deliveryMethod}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`text-xs font-bold px-3 py-1 rounded-full ${
                              order.status === "SEDANG_DIKEMAS"
                                ? "bg-amber-950 text-amber-300 border border-amber-900"
                                : "bg-neutral-950 text-neutral-400 border border-neutral-800"
                            }`}
                          >
                            {order.status}
                          </span>
                          {order.status === "SEDANG_DIKEMAS" && (
                            <button
                              onClick={() => handleProcessOrder(order.id)}
                              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2 rounded-lg shadow-md transition-colors"
                            >
                              Kemas & Kirim
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Items & Shipping Address */}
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
                        </div>

                        {/* Delivery Address & Financial Summary */}
                        <div className="space-y-4 bg-neutral-950/40 border border-neutral-800/80 p-4 rounded-2xl">
                          <div>
                            <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Alamat Pengiriman</p>
                            <p className="text-sm text-neutral-300 mt-1 leading-relaxed">
                              {order.buyer.address || "(Alamat belum diatur)"}
                            </p>
                          </div>
                          <div className="border-t border-neutral-800 pt-3 flex justify-between items-center">
                            <span className="text-xs text-neutral-400">Total Pendapatan Toko</span>
                            <span className="text-base font-extrabold text-blue-400">
                              Rp {order.subtotal.toLocaleString("id-ID")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 z-50 animate-in fade-in duration-200">
          <div className="bg-neutral-900 border border-neutral-800 max-w-md w-full rounded-3xl p-8 relative shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold text-white mb-6">
              {editingProduct ? "Edit Detail Produk" : "Tambah Produk Baru"}
            </h2>

            {productError && (
              <div className="bg-red-950/50 border border-red-800 text-red-200 px-4 py-3 rounded-lg text-xs mb-4">
                {productError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Nama Produk
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Mechanical Keyboard"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Deskripsi
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Tulis deskripsi detail produk..."
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Contoh: 150000"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Stok
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Contoh: 10"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-4 border-t border-neutral-800/80 mt-6">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="w-1/2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 py-3 rounded-xl font-semibold transition-colors text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-semibold transition-all text-sm shadow-lg shadow-blue-500/10"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
