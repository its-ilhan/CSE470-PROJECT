import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Notification from "@/lib/models/Notification";
import mongoose from "mongoose";

// GET /api/notifications/[id] - Get a specific notification
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to view notifications" },
        { status: 401 }
      );
    }

    const notificationId = params.id;

    await dbConnect();

    // Validate if this is a valid ObjectId
    if (!mongoose.isValidObjectId(notificationId)) {
      return NextResponse.json(
        { error: "Invalid notification ID" },
        { status: 400 }
      );
    }

    // Get the notification
    const notification = await Notification.findById(notificationId)
      .populate("sender", "name image companyName roles")
      .populate("relatedEntity.id");

    if (!notification) {
      return NextResponse.json(
        { error: "Notification not found" },
        { status: 404 }
      );
    }

    // Check if the notification belongs to the user
    if (notification.recipient.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized to access this notification" },
        { status: 403 }
      );
    }

    return NextResponse.json({ notification });
  } catch (error) {
    console.error("Error fetching notification:", error);
    return NextResponse.json(
      { error: "Failed to fetch notification" },
      { status: 500 }
    );
  }
}

// PUT /api/notifications/[id] - Mark a specific notification as read
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to update notifications" },
        { status: 401 }
      );
    }

    const notificationId = params.id;

    await dbConnect();

    // Validate if this is a valid ObjectId
    if (!mongoose.isValidObjectId(notificationId)) {
      return NextResponse.json(
        { error: "Invalid notification ID" },
        { status: 400 }
      );
    }

    // Find the notification first to check ownership
    const notification = await Notification.findById(notificationId);

    if (!notification) {
      return NextResponse.json(
        { error: "Notification not found" },
        { status: 404 }
      );
    }

    // Check if the notification belongs to the user
    if (notification.recipient.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized to update this notification" },
        { status: 403 }
      );
    }

    // Update the notification
    notification.read = true;
    await notification.save();

    return NextResponse.json({
      notification,
      success: true,
    });
  } catch (error) {
    console.error("Error updating notification:", error);
    return NextResponse.json(
      { error: "Failed to update notification" },
      { status: 500 }
    );
  }
}

// DELETE /api/notifications/[id] - Delete a specific notification
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to delete notifications" },
        { status: 401 }
      );
    }

    const notificationId = params.id;

    await dbConnect();

    // Validate if this is a valid ObjectId
    if (!mongoose.isValidObjectId(notificationId)) {
      return NextResponse.json(
        { error: "Invalid notification ID" },
        { status: 400 }
      );
    }

    // Find the notification first to check ownership
    const notification = await Notification.findById(notificationId);

    if (!notification) {
      return NextResponse.json(
        { error: "Notification not found" },
        { status: 404 }
      );
    }

    // Check if the notification belongs to the user
    if (notification.recipient.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Unauthorized to delete this notification" },
        { status: 403 }
      );
    }

    // Delete the notification
    await notification.deleteOne();

    return NextResponse.json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting notification:", error);
    return NextResponse.json(
      { error: "Failed to delete notification" },
      { status: 500 }
    );
  }
}
