import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ReviewForm from "@/components/ReviewForm";
import Link from "next/link";

export const revalidate = 0; // Disable static rendering cache for dynamic content

export default async function Home() {
  const user = await getCurrentUser();

  // Fetch data
  const products = await prisma.product.findMany({
    include: { store: true },
  });

  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
      <Navbar user={user} />

      {/* Hero Section */}
      <header className="relative py-24 px-6 overflow-hidden bg-radial from-blue-900/20 via-neutral-950 to-neutral-950 border-b border-neutral-900">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <span className="inline-block text-xs bg-blue-900/50 text-blue-300 border border-blue-800 px-3 py-1 rounded-full font-semibold uppercase tracking-wider mb-6 animate-pulse">
            COMPFEST 18 Academy Selection
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6 leading-tight">
            Connecting Marketplace <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              In One Experience.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            SEAPEDIA adalah platform e-commerce multi-role masa kini yang menghubungkan Penjual, Pembeli, Kurir, dan Admin secara seamless dan aman.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg hover:shadow-blue-500/25 transition-all transform hover:-translate-y-0.5"
            >
              Mulai Daftar Sekarang
            </Link>
            <Link
              href="#products"
              className="w-full sm:w-auto bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-700 font-semibold px-8 py-3.5 rounded-xl transition-all"
            >
              Lihat Produk
            </Link>
          </div>
        </div>

        {/* Decorative background glows */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      </header>

      {/* Public Products Catalog */}
      <section id="products" className="py-20 px-6 max-w-7xl mx-auto w-full flex-grow">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-white mb-2">Katalog Produk Publik</h2>
          <p className="text-neutral-400 text-sm md:text-base">
            Temukan barang-barang terbaik dari berbagai penjual resmi di SEAPEDIA.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-16 bg-neutral-900/30 border border-neutral-800 rounded-2xl">
            <p className="text-neutral-500 text-sm">Belum ada produk yang dijual saat ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 group"
              >
                {/* Visual placeholder */}
                <div className="h-48 bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center relative border-b border-neutral-800 group-hover:from-neutral-700/50 group-hover:to-neutral-800/50 transition-colors">
                  <span className="text-5xl">📦</span>
                  <span className="absolute top-3 right-3 text-xs bg-neutral-950 text-neutral-400 px-2.5 py-1 rounded-full font-medium">
                    Stok: {product.stock}
                  </span>
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  <span className="text-xs text-blue-400 font-semibold mb-1 uppercase tracking-wider">
                    🏪 {product.store.name}
                  </span>
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-400 transition-colors line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-xs text-neutral-400 mb-4 line-clamp-2 leading-relaxed flex-grow">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-neutral-800">
                    <span className="text-lg font-extrabold text-white">
                      Rp {product.price.toLocaleString("id-ID")}
                    </span>
                    <Link
                      href={`/products/${product.id}`}
                      className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                    >
                      Detail
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reviews & Testimonials Section */}
      <section id="reviews" className="py-20 px-6 bg-neutral-900/40 border-t border-neutral-900 border-b border-neutral-900 w-full">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left Column: Form */}
          <div className="lg:sticky lg:top-28">
            <h2 className="text-3xl font-extrabold text-white mb-4">Ulasan Pengalaman</h2>
            <p className="text-neutral-400 text-sm md:text-base mb-8 leading-relaxed">
              Kritik dan saran Anda sangat berharga untuk pengembangan platform SEAPEDIA. Silakan bagikan pengalaman Anda menggunakan aplikasi kami.
            </p>
            <ReviewForm />
          </div>

          {/* Right Column: List */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-4">Ulasan Terbaru</h3>
            {reviews.length === 0 ? (
              <div className="text-center py-10 bg-neutral-900/20 border border-neutral-800/50 rounded-xl">
                <p className="text-neutral-500 text-xs">Belum ada ulasan saat ini.</p>
              </div>
            ) : (
              reviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-neutral-900/60 border border-neutral-800/80 p-5 rounded-2xl shadow-md transition-all hover:bg-neutral-900"
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-semibold text-neutral-200 text-sm flex items-center gap-1.5">
                      👤 {review.reviewerName}
                    </span>
                    <span className="text-[10px] text-neutral-500 font-medium">
                      {new Date(review.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg
                        key={i}
                        className={`w-4 h-4 ${i < review.rating ? "text-amber-400" : "text-neutral-700"}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>

                  <p className="text-neutral-400 text-xs md:text-sm leading-relaxed italic">
                    "{review.comment}"
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
