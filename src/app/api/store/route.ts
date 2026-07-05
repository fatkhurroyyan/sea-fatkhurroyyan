import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (user.activeRole !== "SELLER") {
      return NextResponse.json(
        { error: "Only sellers can create stores." },
        { status: 403 }
      );
    }

    const { name } = await req.json();
    if (!name || name.trim() === "") {
      return NextResponse.json(
        { error: "Nama toko wajib diisi." },
        { status: 400 }
      );
    }

    // Check if store name is already taken
    const existingStoreName = await prisma.store.findUnique({
      where: { name: name.trim() },
    });
    if (existingStoreName) {
      return NextResponse.json(
        { error: "Nama toko sudah digunakan oleh penjual lain." },
        { status: 400 }
      );
    }

    // Check if user already owns a store
    const userStore = await prisma.store.findUnique({
      where: { userId: user.userId },
    });
    if (userStore) {
      return NextResponse.json(
        { error: "Anda sudah memiliki toko." },
        { status: 400 }
      );
    }

    const newStore = await prisma.store.create({
      data: {
        name: name.trim(),
        userId: user.userId,
      },
    });

    return NextResponse.json(newStore);
  } catch (error) {
    console.error("Store creation error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
