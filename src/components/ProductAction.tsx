"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ProductActionProps {
  product: {
    id: number;
    name: string;
    price: number;
    stock: number;
    storeId: number;
    store: {
      id: number;
      name: string;
    };
  };
  user: {
    userId: number;
    username: string;
    roles: string[];
    activeRole: string | null;
  } | null;
}

export default function ProductAction({ product, user }: ProductActionProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAddToCart = () => {
    if (!user) {
      router.push("/login");
      return;
    }

    if (user.activeRole !== "BUYER") {
      router.push("/select-role");
      return;
    }

    const currentCartStr = localStorage.getItem("seapedia_cart");
    let currentCart: any[] = [];
    if (currentCartStr) {
      currentCart = JSON.parse(currentCartStr);
    }

    // Single-store validation rule
    if (currentCart.length > 0 && currentCart[0].storeId !== product.storeId) {
      const confirmClear = confirm(
        `Keranjang Anda sudah berisi produk dari toko "${currentCart[0].storeName}".\nApakah Anda ingin mengosongkan keranjang belanja Anda untuk membeli dari toko "${product.store.name}"?`
      );
      if (!confirmClear) return;
      currentCart = []; // Clear cart
    }

    // Add or update item in cart
    const existingIndex = currentCart.findIndex((item) => item.productId === product.id);
    if (existingIndex > -1) {
      const newQty = currentCart[existingIndex].quantity + quantity;
      if (newQty > product.stock) {
        alert(`Gagal menambah barang. Total kuantitas di keranjang melebihi stok (${product.stock}).`);
        return;
      }
      currentCart[existingIndex].quantity = newQty;
    } else {
      currentCart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        stock: product.stock,
        storeId: product.storeId,
        storeName: product.store.name,
      });
    }

    localStorage.setItem("seapedia_cart", JSON.stringify(currentCart));
    setAdded(true);

    // Dispatch custom event to notify Navbar of cart updates
    window.dispatchEvent(new Event("seapedia_cart_updated"));

    setTimeout(() => {
      setAdded(false);
    }, 2000);
  };

  const adjustQuantity = (amount: number) => {
    const newQty = quantity + amount;
    if (newQty >= 1 && newQty <= product.stock) {
      setQuantity(newQty);
    }
  };

  // If stock is 0
  if (product.stock === 0) {
    return (
      <div className="bg-red-950/20 border border-red-900/50 rounded-xl p-4 text-center mt-6">
        <p className="text-sm text-red-400 font-semibold">❌ Stok Produk Habis</p>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <div className="mt-8 pt-6 border-t border-neutral-800/80">
        <button
          onClick={() => router.push("/login")}
          className="w-full bg-neutral-800 hover:bg-neutral-700 text-white font-semibold py-3.5 rounded-xl transition-all"
        >
          🔑 Login Sebagai Pembeli untuk Membeli
        </button>
      </div>
    );
  }

  // Logged in but active role is not BUYER
  if (user.activeRole !== "BUYER") {
    return (
      <div className="mt-8 pt-6 border-t border-neutral-800/80 text-center">
        <button
          onClick={() => router.push("/select-role")}
          className="w-full bg-indigo-950/40 hover:bg-indigo-900/40 border border-indigo-800 text-indigo-300 font-semibold py-3.5 rounded-xl transition-all"
        >
          🔄 Ganti Active Role ke BUYER
        </button>
        <p className="text-[10px] text-neutral-500 mt-2">
          Anda saat ini menggunakan peran aktif: {user.activeRole}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 pt-6 border-t border-neutral-800/80">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Kuantitas</span>
        
        {/* Quantity Select */}
        <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-lg p-1">
          <button
            onClick={() => adjustQuantity(-1)}
            disabled={quantity <= 1}
            className="text-neutral-400 hover:text-white px-2.5 py-1 text-sm font-extrabold disabled:opacity-30 focus:outline-none"
          >
            －
          </button>
          <span className="text-sm font-semibold text-neutral-200 w-8 text-center select-none">
            {quantity}
          </span>
          <button
            onClick={() => adjustQuantity(1)}
            disabled={quantity >= product.stock}
            className="text-neutral-400 hover:text-white px-2.5 py-1 text-sm font-extrabold disabled:opacity-30 focus:outline-none"
          >
            ＋
          </button>
        </div>
      </div>

      <button
        onClick={handleAddToCart}
        className={`w-full font-bold py-3.5 rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-2 ${
          added
            ? "bg-green-600 text-white"
            : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white"
        }`}
      >
        {added ? "✓ Ditambahkan ke Keranjang" : "🛒 Tambah Ke Keranjang"}
      </button>
    </div>
  );
}
