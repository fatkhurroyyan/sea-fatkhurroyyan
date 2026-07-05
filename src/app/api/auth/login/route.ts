import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword, createSessionToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user || !comparePassword(password, user.password)) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    const rolesList = user.roles.split(",");

    // Create session token
    const token = await createSessionToken({
      userId: user.id,
      username: user.username,
      roles: rolesList,
    });

    const cookieStore = await cookies();

    // Set session cookie
    cookieStore.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    // If user has only one role, automatically set active role
    let needsRoleSelection = true;
    if (rolesList.length === 1) {
      cookieStore.set("active_role", rolesList[0], {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24,
        path: "/",
      });
      needsRoleSelection = false;
    }

    return NextResponse.json({
      message: "Login successful.",
      userId: user.id,
      username: user.username,
      roles: rolesList,
      needsRoleSelection,
      activeRole: rolesList.length === 1 ? rolesList[0] : null,
    });
  } catch (error: any) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
