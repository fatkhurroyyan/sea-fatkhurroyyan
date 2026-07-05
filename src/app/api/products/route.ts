import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const sellerOnly = searchParams.get("seller") === "true";

    if (sellerOnly) {
      const user = await getCurrentUser();
      if (!user || user.activeRole !== "SELLER") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const store = await prisma.store.findUnique({
        where: { userId: user.userId },
      });

      if (!store) {
        return NextResponse.json({ products: [] });
      }

      const products = await prisma.product.findMany({
        where: { storeId: store.id },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ products });
    }

    // Default: public listing
    const products = await prisma.product.findMany({
      include: { store: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Fetch products error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.activeRole !== "SELLER") {
      return NextResponse.json(
        { error: "Only sellers can create products." },
        { status: 403 }
      );
    }

    const store = await prisma.store.findUnique({
      where: { userId: user.userId },
    });

    if (!store) {
      return NextResponse.json(
        { error: "Anda harus membuat toko terlebih dahulu." },
        { status: 400 }
      );
    }

    const { name, description, price, stock } = await req.json();

    if (!name || name.trim() === "") {
      return NextResponse.json({ error: "Nama produk wajib diisi." }, { status: 400 });
    }
    if (!description || description.trim() === "") {
      return NextResponse.json({ error: "Deskripsi produk wajib diisi." }, { status: 400 });
    }
    if (price === undefined || price === null || isNaN(price) || price < 0) {
      return NextResponse.json({ error: "Harga produk tidak valid." }, { status: 400 });
    }
    if (stock === undefined || stock === null || isNaN(stock) || stock < 0) {
      return NextResponse.json({ error: "Stok produk tidak valid." }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        description: description.trim(),
        price: parseFloat(price),
        stock: parseInt(stock),
        storeId: store.id,
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
