import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import FundingRequest from "@/lib/models/FundingRequest";
import Bid from "@/lib/models/Bid";
import User from "@/lib/models/User";
import mongoose, { Types } from "mongoose";
import { sendNotification } from "@/lib/notifications";

// Get all bids for a funding request
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    const fundingRequestId = params.id;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(fundingRequestId)) {
      return NextResponse.json(
        { error: "Invalid funding request ID" },
        { status: 400 }
      );
    }

    // Find all bids for this funding request
    const bids = await Bid.find({ fundingRequestId })
      .populate({
        path: "investorId",
        select: "name image companyName",
      })
      .sort({ createdAt: -1 });

    return NextResponse.json({ bids });
  } catch (error) {
    console.error("Error fetching bids:", error);
    return NextResponse.json(
      { error: "Failed to fetch bids" },
      { status: 500 }
    );
  }
}

// Create a new bid
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`POST request for new bid in deal room ${params.id}`);
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      console.log("Unauthorized access attempt - no session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    await dbConnect();

    const fundingRequestId = params.id;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(fundingRequestId)) {
      console.log(`Invalid funding request ID: ${fundingRequestId}`);
      return NextResponse.json(
        { error: "Invalid funding request ID" },
        { status: 400 }
      );
    }

    // Verify the user is an investor
    const user = await User.findById(userId);
    if (!user || !user.roles.includes("investor")) {
      console.log(`User ${userId} is not an investor`);
      return NextResponse.json(
        { error: "Only investors can create bids" },
        { status: 403 }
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

    // Check if the deal is already funded/accepted
    if (fundingRequest.status === "funded" || fundingRequest.acceptedBidId) {
      console.log(
        `Deal already accepted for ${fundingRequestId}, rejecting new bids`
      );
      return NextResponse.json(
        {
          error:
            "This funding request has already been accepted and is no longer open for new offers",
        },
        { status: 403 }
      );
    }

    const data = await req.json();
    const {
      amount,
      equity,
      valuation,
      message,
      terms = [],
      parentBidId = null,
    } = data;

    // Validate required fields
    if (!amount || !equity || !valuation || !message) {
      console.log("Missing required fields in bid data");
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Create the new bid
    const newBid = new Bid({
      investorId: userId,
      fundingRequestId,
      amount,
      equity,
      valuation,
      message,
      terms,
      status: "pending",
    });

    await newBid.save();
    console.log(`New bid created with ID: ${newBid._id}`);

    // Add bid to funding request
    fundingRequest.bids.push(newBid._id as unknown as Types.ObjectId);
    await fundingRequest.save();
    console.log(`Bid added to funding request ${fundingRequestId}`);

    // Send notifications in a try/catch to prevent errors from affecting the main response
    try {
      // Only send notification if we have a valid startup ID
      if (fundingRequest.startupId) {
        const startupId = fundingRequest.startupId.toString();
        console.log(
          `Sending notification to startup ${startupId} about new bid`
        );

        await sendNotification({
          type: "new_bid",
          recipient: startupId,
          sender: userId,
          fundingRequestId: fundingRequestId,
          bidId: String(newBid._id),
          message: `New bid of ${amount} for ${equity}% equity on your funding request: ${fundingRequest.title}`,
        });
      }

      // Check for counter-offer notifications
      if (parentBidId && mongoose.Types.ObjectId.isValid(parentBidId)) {
        const parentBid = await Bid.findById(parentBidId);

        // Make sure the parent bid exists and has a valid investor ID
        if (parentBid && parentBid.investorId) {
          // Convert ObjectId to string for the notification function
          const recipientId = parentBid.investorId.toString();
          console.log(
            `Sending counter-offer notification to investor ${recipientId}`
          );

          await sendNotification({
            type: "counter_offer",
            recipient: recipientId,
            sender: userId,
            fundingRequestId: fundingRequestId,
            bidId: String(newBid._id),
            message: `Counter offer received: ${amount} for ${equity}% equity`,
          });
        }
      }
    } catch (notificationError) {
      console.error("Error sending notification:", notificationError);
      // Don't throw the error - just log it
    }

    // For the response, populate investor data for immediate display
    const populatedBid = {
      ...newBid.toObject(),
      investorId: {
        _id: user._id?.toString(),
        id: user._id?.toString(),
        name: user.name || "",
        image: user.image || "",
        companyName: user.companyName || "",
      },
    };

    return NextResponse.json({ bid: populatedBid }, { status: 201 });
  } catch (error) {
    console.error("Error creating bid:", error);
    return NextResponse.json(
      { error: "Failed to create bid" },
      { status: 500 }
    );
  }
}
