import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/lib/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { createConnectionRequestNotification } from "@/lib/notificationService";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    // Check if user is authenticated
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentUserId = session.user.id;
    const targetUserId = params.id;

    // Prevent self-connection
    if (currentUserId === targetUserId) {
      return NextResponse.json(
        { error: "Cannot connect with yourself" },
        { status: 400 }
      );
    }

    // Get both users
    const [currentUser, targetUser] = await Promise.all([
      User.findById(currentUserId),
      User.findById(targetUserId),
    ]);

    if (!currentUser || !targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if already connected
    if (currentUser.connections.includes(targetUserId)) {
      return NextResponse.json({ error: "Already connected" }, { status: 400 });
    }

    // Check if request already sent
    if (currentUser.connectionRequestsSent.includes(targetUserId)) {
      return NextResponse.json(
        { error: "Connection request already sent" },
        { status: 400 }
      );
    }

    // Check if request already received
    if (currentUser.connectionRequestsReceived.includes(targetUserId)) {
      return NextResponse.json(
        { error: "Connection request already received" },
        { status: 400 }
      );
    }

    // Add to sent requests
    currentUser.connectionRequestsSent.push(targetUserId);
    await currentUser.save();

    // Add to received requests
    targetUser.connectionRequestsReceived.push(currentUserId);
    await targetUser.save();

    // Create notification
    await createConnectionRequestNotification(targetUserId, currentUserId);

    return NextResponse.json({
      message: "Connection request sent successfully",
    });
  } catch (error) {
    console.error("Error sending connection request:", error);
    return NextResponse.json(
      { error: "Failed to send connection request" },
      { status: 500 }
    );
  }
}
