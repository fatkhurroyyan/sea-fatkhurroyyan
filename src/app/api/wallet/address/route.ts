import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { address } = await req.json();
    if (!address || address.trim() === "") {
      return NextResponse.json(
        { error: "Alamat pengiriman tidak boleh kosong." },
        { status: 400 }
      );
    }

    await prisma.user.update({
      where: { id: user.userId },
      data: {
        address: address.trim(),
      },
    });

    return NextResponse.json({
      message: "Alamat pengiriman berhasil diperbarui.",
      address: address.trim(),
    });
  } catch (error) {
    console.error("Address update error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
