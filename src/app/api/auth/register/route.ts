import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { username, password, roles } = await req.json();

    if (!username || !password || !roles || !Array.isArray(roles) || roles.length === 0) {
      return NextResponse.json(
        { error: "Username, password, and at least one role are required." },
        { status: 400 }
      );
    }

    // Clean and validate roles
    const validRoles = ["BUYER", "SELLER", "DRIVER"];
    const cleanedRoles = roles.map((r: string) => r.toUpperCase()).filter((r: string) => validRoles.includes(r));

    if (cleanedRoles.length === 0) {
      return NextResponse.json(
        { error: "Invalid roles provided. Valid roles are BUYER, SELLER, and DRIVER." },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username is already taken." },
        { status: 400 }
      );
    }

    // Create user
    const hashedPassword = hashPassword(password);
    const rolesString = cleanedRoles.join(",");

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        roles: rolesString,
      },
    });

    // Create wallet if user has BUYER role
    if (cleanedRoles.includes("BUYER")) {
      await prisma.wallet.create({
        data: {
          userId: user.id,
          balance: 0.0,
        },
      });
    }

    return NextResponse.json(
      { message: "Registration successful. You can now login.", userId: user.id },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Register Error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
