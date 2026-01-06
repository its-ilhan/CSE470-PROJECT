import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Notification from "@/lib/models/Notification";
import mongoose from "mongoose";

// GET /api/notifications - Get all notifications for the current user
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to access your notifications" },
        { status: 401 }
      );
    }

    await dbConnect();

    // Get query parameters for filtering
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const read = searchParams.get("read");

    // Build query conditions
    const query: any = { recipient: session.user.id };

    if (type) {
      query.type = type;
    }

    if (read !== null) {
      query.read = read === "true";
    }

    // Get notifications with pagination
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("sender", "name image companyName roles")
      .populate("relatedEntity.id");

    // Get unread count
    const unreadCount = await Notification.countDocuments({
      recipient: session.user.id,
      read: false,
    });

    return NextResponse.json({
      notifications,
      unreadCount,
      page,
      limit,
    });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

// POST /api/notifications - Create a new notification
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to create notifications" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { recipientId, type, content, relatedEntity } = body;

    if (!recipientId || !type || !content) {
      return NextResponse.json(
        { error: "Recipient ID, type, and content are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Create new notification
    const newNotification = await Notification.create({
      recipient: recipientId,
      sender: session.user.id,
      type,
      content,
      read: false,
      relatedEntity,
    });

    return NextResponse.json(
      {
        notification: newNotification,
        success: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating notification:", error);
    return NextResponse.json(
      { error: "Failed to create notification" },
      { status: 500 }
    );
  }
}

// PUT /api/notifications - Mark all notifications as read
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to update notifications" },
        { status: 401 }
      );
    }

    await dbConnect();

    // Update all unread notifications
    const result = await Notification.updateMany(
      { recipient: session.user.id, read: false },
      { read: true }
    );

    return NextResponse.json({
      success: true,
      notificationsMarkedAsRead: result.modifiedCount,
    });
  } catch (error) {
    console.error("Error marking notifications as read:", error);
    return NextResponse.json(
      { error: "Failed to mark notifications as read" },
      { status: 500 }
    );
  }
}
