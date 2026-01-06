import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import FundingRequest from "@/lib/models/FundingRequest";
import DealRoomMessage from "@/lib/models/DealRoomMessage";
import Bid from "@/lib/models/Bid";
import User from "@/lib/models/User";
import mongoose from "mongoose";

// Get chat messages for a funding request
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`GET request for chat messages in deal room ${params.id}`);
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      console.log("Unauthorized access attempt - no session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const fundingRequestId = params.id;
    await dbConnect();
    console.log(`Connected to database, user: ${session.user.id}`);

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(fundingRequestId)) {
      console.log(`Invalid funding request ID: ${fundingRequestId}`);
      return NextResponse.json(
        { error: "Invalid funding request ID" },
        { status: 400 }
      );
    }

    // Find the funding request
    const fundingRequest = await FundingRequest.findById(fundingRequestId);

    if (!fundingRequest) {
      console.log(`Funding request not found: ${fundingRequestId}`);
      return NextResponse.json(
        { error: "Funding request not found" },
        { status: 404 }
      );
    }

    // Verify user has access (either the startup owner or an investor with a bid)
    const userId = session.user.id;
    console.log(`Checking access for user: ${userId}`);

    const isStartupOwner =
      fundingRequest.startupId &&
      fundingRequest.startupId.toString() === userId;

    console.log(`Is startup owner: ${isStartupOwner}`);

    let hasAccess = isStartupOwner;

    if (!hasAccess) {
      // Check if user is an investor with a bid on this funding request
      try {
        // Use imported Bid model directly
        const bidExists = await Bid.exists({
          fundingRequestId,
          investorId: userId,
        });

        hasAccess = !!bidExists;
        console.log(`Has active bid: ${hasAccess}`);
      } catch (bidError) {
        console.error("Error checking bid status:", bidError);
      }
    }

    if (!hasAccess) {
      console.log(
        `Access denied for user ${userId} to chat ${fundingRequestId}`
      );
      return NextResponse.json(
        { error: "You don't have access to this chat" },
        { status: 403 }
      );
    }

    // Get chat messages
    const messages = await DealRoomMessage.find({ fundingRequestId })
      .populate({
        path: "sender",
        select: "name image companyName",
      })
      .sort({ createdAt: 1 });

    console.log(
      `Found ${messages.length} messages for deal room ${fundingRequestId}`
    );

    // Mark messages as read
    await DealRoomMessage.updateMany(
      {
        fundingRequestId,
        sender: { $ne: userId },
        readBy: { $ne: userId },
      },
      { $addToSet: { readBy: userId } }
    );

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Error fetching chat messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch chat messages" },
      { status: 500 }
    );
  }
}

// Send a chat message
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`POST request to send chat message in deal room ${params.id}`);
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      console.log("Unauthorized access attempt - no session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const fundingRequestId = params.id;
    const userId = session.user.id;
    const { content, attachments = [] } = await req.json();

    console.log(
      `Message content from user ${userId}: ${content.substring(0, 50)}${
        content.length > 50 ? "..." : ""
      }`
    );

    // Validate required fields
    if (!content || content.trim() === "") {
      console.log("Empty message content rejected");
      return NextResponse.json(
        { error: "Message content is required" },
        { status: 400 }
      );
    }

    await dbConnect();
    console.log(`Connected to database for message creation`);

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(fundingRequestId)) {
      console.log(`Invalid funding request ID: ${fundingRequestId}`);
      return NextResponse.json(
        { error: "Invalid funding request ID" },
        { status: 400 }
      );
    }

    // Find the funding request
    const fundingRequest = await FundingRequest.findById(fundingRequestId);

    if (!fundingRequest) {
      console.log(`Funding request not found: ${fundingRequestId}`);
      return NextResponse.json(
        { error: "Funding request not found" },
        { status: 404 }
      );
    }

    // Verify user has access (either the startup owner or an investor with a bid)
    const isStartupOwner =
      fundingRequest.startupId &&
      fundingRequest.startupId.toString() === userId;

    console.log(`Is startup owner: ${isStartupOwner}`);

    let hasAccess = isStartupOwner;

    if (!hasAccess) {
      // Check if user is an investor with a bid on this funding request
      try {
        // Use imported Bid model directly
        const bidExists = await Bid.exists({
          fundingRequestId,
          investorId: userId,
        });

        hasAccess = !!bidExists;
        console.log(`Has active bid: ${hasAccess}`);
      } catch (bidError) {
        console.error("Error checking bid status:", bidError);
      }
    }

    if (!hasAccess) {
      console.log(
        `Access denied for user ${userId} to chat ${fundingRequestId}`
      );
      return NextResponse.json(
        { error: "You don't have access to this chat" },
        { status: 403 }
      );
    }

    // Create the message
    const message = new DealRoomMessage({
      fundingRequestId,
      sender: userId,
      content,
      attachments,
      readBy: [userId], // Mark as read by sender
    });

    await message.save();
    console.log(`New message saved with ID: ${message._id}`);

    // Populate sender information for response
    await message.populate({
      path: "sender",
      select: "name image companyName",
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error("Error sending chat message:", error);
    return NextResponse.json(
      { error: "Failed to send chat message" },
      { status: 500 }
    );
  }
}
