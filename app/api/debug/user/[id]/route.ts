import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/lib/models/User";
import { ObjectId } from "mongodb";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Always await params
    const userId = await params.id;
    console.log("Debug: Getting user with ID:", userId);

    await dbConnect();

    // Handle both string format and ObjectId format
    let user;

    try {
      if (ObjectId.isValid(userId)) {
        user = await User.findById(userId).select("-password");
        console.log("Debug: User found by ID:", user ? "Yes" : "No");
      } else {
        console.log("Debug: Invalid ObjectId");
        return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
      }
    } catch (err) {
      console.error("Debug: Error finding user:", err);
    }

    if (!user) {
      return NextResponse.json(
        { error: "User not found", id: userId },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name || "Unknown User",
        email: user.email,
        image: user.image || null,
        roles: user.roles || [],
        companyName: user.companyName || "",
      },
    });
  } catch (error) {
    console.error("Debug API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch user" },
      { status: 500 }
    );
  }
}
