import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const topupAmount = 100000.0; // Fixed Rp 100,000 per click simulator

    // Try to get existing wallet or create one
    let wallet = await prisma.wallet.findUnique({
      where: { userId: user.userId },
    });

    if (!wallet) {
      wallet = await prisma.wallet.create({
        data: {
          userId: user.userId,
          balance: topupAmount,
        },
      });
    } else {
      wallet = await prisma.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: wallet.balance + topupAmount,
        },
      });
    }

    // Record transaction
    await prisma.transaction.create({
      data: {
        walletId: wallet.id,
        amount: topupAmount,
        type: "TOPUP",
      },
    });

    return NextResponse.json({
      message: "Top-up simulator berhasil.",
      balance: wallet.balance,
    });
  } catch (error) {
    console.error("Top-up simulation error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
