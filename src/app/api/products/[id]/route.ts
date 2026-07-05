import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.activeRole !== "SELLER") {
      return NextResponse.json({ error: "Unauthorized role" }, { status: 403 });
    }

    const store = await prisma.store.findUnique({
      where: { userId: user.userId },
    });

    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (product.storeId !== store.id) {
      return NextResponse.json(
        { error: "Anda tidak berhak mengubah produk ini." },
        { status: 403 }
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

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        name: name.trim(),
        description: description.trim(),
        price: parseFloat(price),
        stock: parseInt(stock),
      },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.activeRole !== "SELLER") {
      return NextResponse.json({ error: "Unauthorized role" }, { status: 403 });
    }

    const store = await prisma.store.findUnique({
      where: { userId: user.userId },
    });

    if (!store) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (product.storeId !== store.id) {
      return NextResponse.json(
        { error: "Anda tidak berhak menghapus produk ini." },
        { status: 403 }
      );
    }

    await prisma.product.delete({
      where: { id: productId },
    });

    return NextResponse.json({ message: "Produk berhasil dihapus." });
  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
