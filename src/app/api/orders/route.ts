import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const role = searchParams.get("role");

    if (role === "SELLER") {
      const store = await prisma.store.findUnique({
        where: { userId: user.userId },
      });
      if (!store) {
        return NextResponse.json({ orders: [] });
      }

      const orders = await prisma.order.findMany({
        where: { storeId: store.id },
        include: {
          buyer: {
            select: { username: true, address: true },
          },
          items: {
            include: { product: true },
          },
          statusHistory: {
            orderBy: { timestamp: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ orders });
    }

    // Default: Buyer order history
    const orders = await prisma.order.findMany({
      where: { buyerId: user.userId },
      include: {
        store: true,
        items: {
          include: { product: true },
        },
        statusHistory: {
          orderBy: { timestamp: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Fetch orders error:", error);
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

    if (user.activeRole !== "BUYER") {
      return NextResponse.json(
        { error: "Only buyers can make orders." },
        { status: 403 }
      );
    }

    const { items, deliveryMethod } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Keranjang kosong." },
        { status: 400 }
      );
    }

    // Validate delivery method and determine fee
    let deliveryFee = 0;
    const method = deliveryMethod ? deliveryMethod.toUpperCase() : "";
    if (method === "INSTANT") {
      deliveryFee = 20000;
    } else if (method === "NEXT_DAY") {
      deliveryFee = 12000;
    } else if (method === "REGULAR") {
      deliveryFee = 7000;
    } else {
      return NextResponse.json(
        { error: "Metode pengiriman tidak valid." },
        { status: 400 }
      );
    }

    // Retrieve buyer profile (specifically to check address)
    const buyerProfile = await prisma.user.findUnique({
      where: { id: user.userId },
    });
    if (!buyerProfile || !buyerProfile.address) {
      return NextResponse.json(
        { error: "Alamat pengiriman belum diatur. Harap lengkapi di dashboard Anda." },
        { status: 400 }
      );
    }

    // Calculate checkout pricing & validate single-store rule
    let subtotal = 0;
    let storeId: number | null = null;
    const itemsWithDetails: Array<{
      productId: number;
      quantity: number;
      price: number;
      currentStock: number;
      name: string;
    }> = [];

    for (const item of items) {
      const prod = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!prod) {
        return NextResponse.json(
          { error: `Produk dengan ID ${item.productId} tidak ditemukan.` },
          { status: 400 }
        );
      }

      // Enforce single-store rule
      if (storeId === null) {
        storeId = prod.storeId;
      } else if (storeId !== prod.storeId) {
        return NextResponse.json(
          { error: "Satu transaksi hanya boleh berisi produk dari toko yang sama." },
          { status: 400 }
        );
      }

      if (prod.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stok produk "${prod.name}" tidak mencukupi (sisa ${prod.stock}).` },
          { status: 400 }
        );
      }

      const itemTotal = prod.price * item.quantity;
      subtotal += itemTotal;

      itemsWithDetails.push({
        productId: prod.id,
        quantity: item.quantity,
        price: prod.price,
        currentStock: prod.stock,
        name: prod.name,
      });
    }

    if (storeId === null) {
      return NextResponse.json({ error: "Invalid store ID." }, { status: 400 });
    }

    const tax = Math.round(subtotal * 0.12); // PPN 12%
    const total = subtotal + deliveryFee + tax;

    // Check buyer's wallet balance
    const wallet = await prisma.wallet.findUnique({
      where: { userId: user.userId },
    });

    if (!wallet || wallet.balance < total) {
      return NextResponse.json(
        { error: `Saldo wallet tidak mencukupi. Total belanja: Rp ${total.toLocaleString("id-ID")}` },
        { status: 400 }
      );
    }

    // Process order in a transaction block
    const order = await prisma.$transaction(async (tx) => {
      // 1. Deduct wallet
      const updatedWallet = await tx.wallet.update({
        where: { id: wallet.id },
        data: { balance: wallet.balance - total },
      });

      // 2. Log spend transaction
      await tx.transaction.create({
        data: {
          walletId: wallet.id,
          amount: total,
          type: "SPEND",
        },
      });

      // 3. Deduct product stocks
      for (const item of itemsWithDetails) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: item.currentStock - item.quantity },
        });
      }

      // 4. Create Order
      const newOrder = await tx.order.create({
        data: {
          buyerId: user.userId,
          storeId: storeId!,
          deliveryMethod: method,
          subtotal,
          deliveryFee,
          tax,
          total,
          status: "SEDANG_DIKEMAS",
        },
      });

      // 5. Create Order Items
      for (const item of itemsWithDetails) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          },
        });
      }

      // 6. Create Order Status History Log
      await tx.orderStatusHistory.create({
        data: {
          orderId: newOrder.id,
          status: "SEDANG_DIKEMAS",
        },
      });

      return newOrder;
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error("Checkout transaction error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
