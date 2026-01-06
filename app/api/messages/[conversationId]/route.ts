import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Message from "@/lib/models/Message";
import User from "@/lib/models/User";
import mongoose from "mongoose";

export async function GET(
  req: NextRequest,
  { params }: { params: { conversationId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to view messages" },
        { status: 401 }
      );
    }

    const tempConversationId = await params;
    const conversationId = tempConversationId.conversationId;

    console.log("API received conversationId:", conversationId);

    await dbConnect();

    // Validate if this is a valid ObjectId
    if (!mongoose.isValidObjectId(conversationId)) {
      console.log("Invalid ObjectId:", conversationId);
      return NextResponse.json(
        { error: "Invalid conversation ID" },
        { status: 400 }
      );
    }

    // Get the other user's ID from the conversation
    const otherUserId = conversationId;

    // Check if user exists first before doing other operations
    const userExists = await User.exists({ _id: otherUserId });
    if (!userExists) {
      console.log("User does not exist with ID:", otherUserId);
      return NextResponse.json(
        { error: "User not found", messages: [], user: null },
        { status: 404 }
      );
    }

    console.log("User exists with ID:", otherUserId);

    // Get user details regardless of message existence
    const otherUser = await User.findById(otherUserId, {
      name: 1,
      image: 1,
      companyName: 1,
      company: 1,
      roles: 1,
    });

    if (!otherUser) {
      console.log("Failed to get user details for:", otherUserId);
      return NextResponse.json(
        { error: "User not found", messages: [], user: null },
        { status: 404 }
      );
    }

    // First check if there are any messages between users
    const messagesExist = await Message.exists({
      $or: [
        { sender: session.user.id, recipient: otherUserId },
        { sender: otherUserId, recipient: session.user.id },
      ],
    });

    // If no messages exist yet, return 200 with empty messages instead of 404
    if (!messagesExist) {
      console.log(
        "No messages found between users:",
        session.user.id,
        "and",
        otherUserId
      );

      return NextResponse.json(
        {
          error: null,
          messages: [],
          user: {
            id: otherUser._id,
            name: otherUser.name,
            image:
              otherUser.image ||
              `/placeholder.svg?height=40&width=40&text=${otherUser.name.charAt(
                0
              )}`,
            role: otherUser.roles?.[0],
            companyName: otherUser.companyName,
          },
        },
        { status: 200 }
      );
    }

    // Find messages between the two users
    const messages = await Message.find({
      $or: [
        { sender: session.user.id, recipient: otherUserId },
        { sender: otherUserId, recipient: session.user.id },
      ],
    })
      .sort({ createdAt: 1 })
      .populate({
        path: "sender",
        select: "name image",
        model: "User",
      });

    // Mark all unread messages as read
    await Message.updateMany(
      {
        sender: otherUserId,
        recipient: session.user.id,
        readBy: { $ne: session.user.id },
      },
      {
        $addToSet: { readBy: session.user.id },
      }
    );

    // Format messages
    const formattedMessages = messages.map((msg) => {
      const msgSender = msg.sender as any; // Cast to any to access populated fields
      return {
        id: msg._id,
        content: msg.content,
        isFromMe: msgSender._id.toString() === session.user.id,
        sender: {
          id: msgSender._id,
          name: msgSender.name || "",
          image:
            msgSender.image ||
            `/placeholder.svg?height=40&width=40&text=${
              msgSender.name ? msgSender.name.charAt(0) : "?"
            }`,
        },
        createdAt: msg.createdAt,
        isRead:
          msg.readBy.some((id) => id.toString() === otherUserId) ||
          msgSender._id.toString() === session.user.id,
      };
    });

    return NextResponse.json({
      messages: formattedMessages,
      user: {
        id: otherUser._id,
        name: otherUser.name,
        image:
          otherUser.image ||
          `/placeholder.svg?height=40&width=40&text=${otherUser.name.charAt(
            0
          )}`,
        role: otherUser.roles?.[0],
        companyName: otherUser.companyName,
      },
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

// PUT - Mark a message as read
export async function PUT(
  req: NextRequest,
  { params }: { params: { conversationId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tempConversationId = await params;
    const conversationId = tempConversationId.conversationId;

    console.log("Marking messages as read for conversation:", conversationId);

    await dbConnect();

    // First check if this is a valid MongoDB ID
    if (!mongoose.isValidObjectId(conversationId)) {
      console.log("Invalid ObjectId for marking read:", conversationId);
      return NextResponse.json({ error: "Invalid ID format" }, { status: 400 });
    }

    // Check if the ID is actually a user ID
    const userExists = await User.exists({ _id: conversationId });
    if (userExists) {
      console.log("Using user ID to mark messages as read:", conversationId);

      // Update all unread messages from this user
      const result = await Message.updateMany(
        {
          sender: conversationId,
          recipient: session.user.id,
          readBy: { $ne: session.user.id },
        },
        {
          $addToSet: { readBy: session.user.id },
        }
      );

      return NextResponse.json({
        success: true,
        messagesMarkedAsRead: result.modifiedCount,
      });
    }

    // If it's not a user ID, try to find the actual message and mark related messages as read
    const message = await Message.findById(conversationId);
    if (!message) {
      // If ID is not a message ID either, return error
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    // Get the other party from the message
    const otherParty =
      message.sender.toString() === session.user.id
        ? message.recipient
        : message.sender;

    // Update all unread messages from the other party
    const result = await Message.updateMany(
      {
        sender: otherParty,
        recipient: session.user.id,
        readBy: { $ne: session.user.id },
      },
      {
        $addToSet: { readBy: session.user.id },
      }
    );

    return NextResponse.json({
      success: true,
      messagesMarkedAsRead: result.modifiedCount,
    });
  } catch (error) {
    console.error("Error marking messages as read:", error);
    return NextResponse.json(
      { error: "Failed to mark messages as read" },
      { status: 500 }
    );
  }
}
