import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Message from "@/lib/models/Message";
import User from "@/lib/models/User";
import mongoose from "mongoose";
import { createMessageNotification } from "@/lib/notificationService";

// GET /api/messages - Get all conversations for the current user
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to access your messages" },
        { status: 401 }
      );
    }

    await dbConnect();
    const userId = new mongoose.Types.ObjectId(session.user.id);

    // Find all conversations where the user is either the sender or recipient
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: userId }, { recipient: userId }],
        },
      },
      // Sort by creation date descending
      { $sort: { createdAt: -1 } },
      // Group by conversation (combination of sender and recipient)
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$sender", userId] },
              { sender: "$sender", recipient: "$recipient" },
              { sender: "$recipient", recipient: "$sender" },
            ],
          },
          lastMessage: { $first: "$$ROOT" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ["$sender", userId] },
                    { $not: { $in: [userId, "$readBy"] } },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      // Sort by the most recent message
      { $sort: { "lastMessage.createdAt": -1 } },
    ]);

    // Get user details for all conversation participants
    const userIds = conversations.map((conv) => {
      const otherParty = conv._id.sender.equals(userId)
        ? conv._id.recipient
        : conv._id.sender;
      return otherParty;
    });

    const users = await User.find(
      { _id: { $in: userIds } },
      { name: 1, image: 1, companyName: 1, company: 1, roles: 1 }
    );

    // Map user details to conversations
    const conversationsWithUserDetails = conversations.map((conv) => {
      const otherParty = conv._id.sender.equals(userId)
        ? conv._id.recipient
        : conv._id.sender;

      const userDetails = users.find((u) => u._id.equals(otherParty));

      return {
        id: conv.lastMessage._id,
        withUser: {
          id: userDetails?._id,
          name: userDetails?.name,
          image:
            userDetails?.image ||
            `/placeholder.svg?height=40&width=40&text=${
              userDetails?.name?.charAt(0) || "?"
            }`,
          role: userDetails?.roles?.[0],
          companyName: userDetails?.companyName,
        },
        lastMessage: {
          id: conv.lastMessage._id,
          content: conv.lastMessage.content,
          createdAt: conv.lastMessage.createdAt,
          isFromMe: conv.lastMessage.sender.equals(userId),
        },
        unreadCount: conv.unreadCount,
      };
    });

    return NextResponse.json({ conversations: conversationsWithUserDetails });
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return NextResponse.json(
      { error: "Failed to fetch conversations" },
      { status: 500 }
    );
  }
}

// POST /api/messages - Send a new message
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to send messages" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { recipientId, content } = body;

    console.log(
      "Sending message to recipient:",
      recipientId,
      "Content:",
      content.substring(0, 20) + (content.length > 20 ? "..." : "")
    );

    if (!recipientId || !content.trim()) {
      return NextResponse.json(
        { error: "Recipient and message content are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Check if recipient exists
    const recipientExists = await User.exists({ _id: recipientId });
    if (!recipientExists) {
      console.log("Recipient not found:", recipientId);
      return NextResponse.json(
        { error: "Recipient not found" },
        { status: 404 }
      );
    }

    // Create new message
    const newMessage = await Message.create({
      sender: session.user.id,
      recipient: recipientId,
      content,
      readBy: [session.user.id], // Sender has read their own message
    });

    // Create a notification for the recipient
    await createMessageNotification(
      recipientId,
      session.user.id,
      `${session.user.name} sent you a message: ${
        content.length > 30 ? content.substring(0, 30) + "..." : content
      }`
    );

    // Populate sender info
    await newMessage.populate("sender", "name image");

    return NextResponse.json(
      {
        message: newMessage,
        success: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
