import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const { role } = await req.json();
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    if (!role) {
      return NextResponse.json(
        { error: "Role is required." },
        { status: 400 }
      );
    }

    const selectedRole = role.toUpperCase();
    if (!currentUser.roles.includes(selectedRole)) {
      return NextResponse.json(
        { error: `Unauthorized. You do not have the ${selectedRole} role.` },
        { status: 403 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set("active_role", selectedRole, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    return NextResponse.json({
      message: `Active role updated to ${selectedRole}.`,
      activeRole: selectedRole,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
