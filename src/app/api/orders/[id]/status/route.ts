import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const orderId = parseInt(id);
    if (isNaN(orderId)) {
      return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { status } = await req.json();
    const targetStatus = status ? status.toUpperCase() : "";

    const allowedStatuses = [
      "SEDANG_DIKEMAS",
      "MENUNGGU_PENGIRIM",
      "SEDANG_DIKIRIM",
      "PESANAN_SELESAI",
      "DIKEMBALIKAN",
    ];

    if (!allowedStatuses.includes(targetStatus)) {
      return NextResponse.json(
        { error: "Status pesanan tidak valid." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { store: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // Auth verification based on roles
    if (user.activeRole === "SELLER") {
      // Seller can move from SEDANG_DIKEMAS to MENUNGGU_PENGIRIM
      if (order.store.userId !== user.userId) {
        return NextResponse.json(
          { error: "Anda tidak berhak mengubah pesanan untuk toko ini." },
          { status: 403 }
        );
      }
      
      // Enforce valid state progression
      if (targetStatus === "MENUNGGU_PENGIRIM" && order.status !== "SEDANG_DIKEMAS") {
        return NextResponse.json(
          { error: "Pesanan hanya bisa dikemas jika statusnya Sedang Dikemas." },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "Unauthorized role to update order status." },
        { status: 403 }
      );
    }

    // Update order status
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const ord = await tx.order.update({
        where: { id: orderId },
        data: { status: targetStatus },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status: targetStatus,
        },
      });

      return ord;
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Update order status error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
