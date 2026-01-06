import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import FundingRequest from "@/lib/models/FundingRequest";
import Bid from "@/lib/models/Bid";
import User from "@/lib/models/User";
import mongoose, { Types } from "mongoose";
import { sendNotification } from "@/lib/notifications";

// Create a counter offer to a bid
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string; bidId: string } }
) {
  try {
    console.log(
      `POST request to create counter-offer for bid ${params.bidId} in deal room ${params.id}`
    );
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      console.log("Unauthorized access attempt - no session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    console.log(`Connected to database, user: ${session.user.id}`);

    const { id: fundingRequestId, bidId } = params;
    const { amount, equity, valuation, message, terms = [] } = await req.json();

    console.log(`Counter-offer details:`, {
      amount,
      equity,
      valuation,
      messageLength: message ? message.length : 0,
      termsCount: terms.length,
    });

    // Validate ObjectIds
    if (
      !mongoose.Types.ObjectId.isValid(fundingRequestId) ||
      !mongoose.Types.ObjectId.isValid(bidId)
    ) {
      console.log(
        `Invalid IDs: fundingRequestId=${fundingRequestId}, bidId=${bidId}`
      );
      return NextResponse.json(
        { error: "Invalid funding request or bid ID" },
        { status: 400 }
      );
    }

    // Validate required fields
    if (!amount || !equity || !valuation || !message) {
      console.log("Missing required fields in counter-offer data");
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Find the original bid and funding request
    const originalBid = await Bid.findById(bidId);
    const fundingRequest = await FundingRequest.findById(fundingRequestId);

    if (!originalBid || !fundingRequest) {
      console.log(
        `Resource not found: originalBid=${!!originalBid}, fundingRequest=${!!fundingRequest}`
      );
      return NextResponse.json(
        { error: "Bid or funding request not found" },
        { status: 404 }
      );
    }

    console.log(`Found original bid:`, {
      bidId: originalBid._id,
      amount: originalBid.amount,
      status: originalBid.status,
    });

    // Type-safe casting of fundingRequest to access status and acceptedBidId
    const fundingRequestData = fundingRequest.toObject
      ? fundingRequest.toObject()
      : fundingRequest;

    console.log(`Found funding request:`, {
      requestId: fundingRequest._id,
      title: fundingRequestData.title,
      status: fundingRequestData.status || "active", // Default to 'active' if not set
      bidsCount: fundingRequest.bids.length,
    });

    // Check if the deal is already funded/accepted
    const isFunded =
      fundingRequestData.status === "funded" ||
      fundingRequestData.acceptedBidId;
    if (isFunded) {
      console.log(
        `Deal already accepted for ${fundingRequestId}, rejecting new counter-offers`
      );
      return NextResponse.json(
        {
          error:
            "This funding request has already been accepted and is no longer open for new offers",
        },
        { status: 403 }
      );
    }

    // Check if user is allowed to make counter-offer
    const isStartup = fundingRequest.startupId.toString() === session.user.id;
    const isInvestor = originalBid.investorId.toString() === session.user.id;

    console.log(
      `User permissions: isStartup=${isStartup}, isInvestor=${isInvestor}`
    );

    // Startup can counter any investor's bid, investor can only counter if they're the original bidder
    if (!isStartup && !isInvestor) {
      console.log(`Permission denied: neither startup nor original investor`);
      return NextResponse.json(
        { error: "You are not allowed to make a counter-offer to this bid" },
        { status: 403 }
      );
    }

    // Create the counter-offer
    const counterOffer = new Bid({
      investorId: isStartup ? originalBid.investorId : session.user.id,
      fundingRequestId,
      amount,
      equity,
      valuation,
      message,
      terms,
      status: "pending",
      parentBidId: originalBid._id,
      isCounterOffer: true,
      counterOfferedBy: session.user.id,
    });

    await counterOffer.save();
    console.log(`New counter-offer created with ID: ${counterOffer._id}`);

    // Add counter-offer to funding request
    if (counterOffer._id) {
      const counterOfferId =
        typeof counterOffer._id === "object"
          ? counterOffer._id.toString()
          : counterOffer._id.toString
          ? counterOffer._id.toString()
          : String(counterOffer._id);

      fundingRequest.bids.push(new Types.ObjectId(counterOfferId));
      await fundingRequest.save();
      console.log(`Counter-offer added to funding request bids array`);
    } else {
      console.log(
        `Warning: Counter-offer _id is undefined, cannot add to funding request bids`
      );
    }

    // Send notification to the recipient of the counter-offer
    const recipientId = isStartup
      ? originalBid.investorId
      : fundingRequest.startupId;
    const senderName = (await User.findById(session.user.id))?.name || "A user";

    console.log(
      `Sending notification to ${recipientId} about new counter-offer`
    );

    // Safely get the counter-offer ID
    let notificationBidId: string;
    if (counterOffer._id) {
      notificationBidId =
        typeof counterOffer._id === "object"
          ? counterOffer._id.toString()
          : counterOffer._id.toString
          ? counterOffer._id.toString()
          : String(counterOffer._id);
    } else {
      notificationBidId = ""; // Fallback if _id is somehow missing
    }

    await sendNotification({
      type: "counter_offer",
      recipient: recipientId,
      sender: session.user.id,
      fundingRequestId: new Types.ObjectId(fundingRequestId),
      bidId: notificationBidId,
      message: `${senderName} has made a counter-offer: ${amount} for ${equity}% equity`,
      link: `/deal-rooms/${fundingRequestId}`,
    });

    return NextResponse.json({ counterOffer }, { status: 201 });
  } catch (error) {
    console.error("Error creating counter-offer:", error);
    return NextResponse.json(
      { error: "Failed to create counter-offer" },
      { status: 500 }
    );
  }
}
