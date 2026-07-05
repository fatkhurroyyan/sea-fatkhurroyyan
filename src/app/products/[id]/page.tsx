import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductAction from "@/components/ProductAction";
import Link from "next/link";
import { notFound } from "next/navigation";

interface ProductDetailProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetail({ params }: ProductDetailProps) {
  const { id } = await params;
  const user = await getCurrentUser();

  const productId = parseInt(id);
  if (isNaN(productId)) {
    notFound();
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { store: true },
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
      <Navbar user={user} />

      <main className="max-w-4xl mx-auto w-full px-6 py-12 flex-grow">
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 text-sm text-neutral-400 hover:text-white mb-8 transition-colors group"
        >
          <svg
            className="w-4 h-4 transform group-hover:-translate-x-0.5 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-8 p-8 relative">
          {/* Decorative Glow */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-blue-500/5 rounded-full blur-[80px] pointer-events-none"></div>

          {/* Product Image Placeholder */}
          <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-2xl flex items-center justify-center min-h-[300px] border border-neutral-800">
            <span className="text-8xl select-none">📦</span>
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="inline-block text-xs bg-blue-950/60 text-blue-300 border border-blue-900 px-3 py-1 rounded-full font-bold uppercase tracking-wider mb-4">
                🏪 {product.store.name}
              </span>
              <h1 className="text-3xl font-extrabold text-white mb-2 leading-tight">
                {product.name}
              </h1>
              <p className="text-2xl font-extrabold text-blue-400 mb-6">
                Rp {product.price.toLocaleString("id-ID")}
              </p>

              <hr className="border-neutral-800 mb-6" />

              <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                Deskripsi Produk
              </h3>
              <p className="text-neutral-300 text-sm leading-relaxed mb-6">
                {product.description}
              </p>

              <div className="flex space-x-6 text-sm text-neutral-400">
                <div>
                  <span className="text-neutral-500 block text-xs">Ketersediaan Stok</span>
                  <span className="font-semibold text-neutral-200">{product.stock} unit</span>
                </div>
                <div>
                  <span className="text-neutral-500 block text-xs">Tanggal Rilis</span>
                  <span className="font-semibold text-neutral-200">
                    {new Date(product.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Action / Disclaimer Block */}
            <ProductAction product={product} user={user} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
