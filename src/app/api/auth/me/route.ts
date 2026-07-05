import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch additional database info if needed
    const dbUser = await prisma.user.findUnique({
      where: { id: user.userId },
      include: {
        store: true,
        wallet: true,
      },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      userId: dbUser.id,
      username: dbUser.username,
      roles: dbUser.roles.split(","),
      activeRole: user.activeRole,
      store: dbUser.store ? { id: dbUser.store.id, name: dbUser.store.name } : null,
      wallet: dbUser.wallet ? { id: dbUser.wallet.id, balance: dbUser.wallet.balance } : null,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
