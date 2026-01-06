import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import FundingRequest from "@/lib/models/FundingRequest";
import Bid from "@/lib/models/Bid";
import User from "@/lib/models/User";
import Post from "@/lib/models/Post";
import mongoose from "mongoose";
import { sendNotification } from "@/lib/notifications";

// Get a specific bid
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string; bidId: string } }
) {
  try {
    await dbConnect();
    const { bidId } = params;

    console.log(`GET request to fetch bid: ${bidId}`);

    const bid = await Bid.findById(bidId).populate({
      path: "investorId",
      select: "name image logo companyName",
    });

    if (!bid) {
      console.log(`Bid not found: ${bidId}`);
      return NextResponse.json({ error: "Bid not found" }, { status: 404 });
    }

    console.log(`Successfully fetched bid: ${bidId}`);
    return NextResponse.json({ bid });
  } catch (error) {
    console.error("Error fetching bid:", error);
    return NextResponse.json({ error: "Failed to fetch bid" }, { status: 500 });
  }
}

// Update a bid status
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string; bidId: string } }
) {
  try {
    console.log(
      `PATCH request for bid ${params.bidId} in deal room ${params.id}`
    );

    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      console.log("Unauthorized access attempt");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const userId = session.user.id;
    const { id: fundingRequestId, bidId } = params;
    const data = await req.json();

    console.log(
      `User ${userId} attempting to update bid ${bidId} with data:`,
      data
    );

    // Validate request data
    if (!data.status) {
      console.log("Missing status in request body");
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 }
      );
    }

    const { status } = data;

    // Validate status
    if (!["accepted", "rejected", "withdrawn"].includes(status)) {
      console.log(`Invalid status provided: ${status}`);
      return NextResponse.json(
        {
          error:
            "Invalid status. Must be 'accepted', 'rejected', or 'withdrawn'",
        },
        { status: 400 }
      );
    }

    // Find the bid and funding request
    console.log(
      `Looking up bid ${bidId} and funding request ${fundingRequestId}`
    );
    const bid = await Bid.findById(bidId);
    const fundingRequest = await FundingRequest.findById(fundingRequestId);

    if (!bid || !fundingRequest) {
      console.log("Bid or funding request not found");
      return NextResponse.json(
        { error: "Bid or funding request not found" },
        { status: 404 }
      );
    }

    console.log(
      `Found bid with status: ${bid.status}, isCounterOffer: ${bid.isCounterOffer}`
    );
    console.log(`User role: ${session.user.roles?.[0]}, User ID: ${userId}`);

    // Check if funding request is already funded
    const isFunded =
      fundingRequest.status === "funded" || fundingRequest.acceptedBidId;

    if (isFunded && status === "accepted") {
      console.log("Cannot accept bid: funding request is already funded");
      return NextResponse.json(
        { error: "This funding request already has an accepted bid" },
        { status: 409 }
      );
    }

    // Check if user is allowed to update this bid
    const isStartup = fundingRequest.startupId.toString() === userId;
    console.log(`Is startup user: ${isStartup}`);

    // Handle different investorId formats safely
    let isInvestor = false;
    let investorId = "";

    if (typeof bid.investorId === "object" && bid.investorId) {
      investorId = String(bid.investorId._id || bid.investorId.id || "");
      isInvestor = investorId === userId;
    } else if (bid.investorId) {
      investorId = String(bid.investorId);
      isInvestor = investorId === userId;
    }

    console.log(`Is investor user: ${isInvestor}`);
    console.log(`Requested status change: ${status}`);

    // Validate permissions based on role and action
    if (
      ((status === "accepted" || status === "rejected") && !isStartup) ||
      (status === "withdrawn" && !isInvestor && !isStartup)
    ) {
      console.log("Permission denied for this action");
      return NextResponse.json(
        { error: "You are not allowed to perform this action on this bid" },
        { status: 403 }
      );
    }

    // Special case: only allow withdraw for startups if it's their counter offer
    if (
      isStartup &&
      status === "withdrawn" &&
      (!bid.isCounterOffer || String(bid.counterOfferedBy) !== userId)
    ) {
      console.log("Startup can only withdraw their own counter offers");
      return NextResponse.json(
        { error: "Startups can only withdraw their own counter offers" },
        { status: 403 }
      );
    }

    // Update the bid status
    console.log(`Updating bid ${bidId} status to: ${status}`);
    bid.status = status;
    await bid.save();
    console.log(`Successfully updated bid status`);

    // Handle notifications and side effects for different status changes
    console.log(`Processing side effects for ${status} action`);

    if (status === "accepted") {
      console.log("Processing accepted bid actions");
      // Mark the funding request as funded
      fundingRequest.set("status", "funded");
      fundingRequest.set("acceptedBidId", bid._id);
      await fundingRequest.save();
      console.log("Updated funding request as funded");

      // Get the startup and investor details
      const startup = await User.findById(fundingRequest.startupId);
      const investor = await User.findById(
        typeof bid.investorId === "object"
          ? bid.investorId._id || bid.investorId.id
          : bid.investorId
      );

      if (startup && investor) {
        console.log("Creating posts for successful deal");
        try {
          // Create a post from the startup's profile
          const startupPostContent = `We're excited to announce that ${
            startup.companyName || startup.name
          } has secured funding of ${bid.amount} from ${
            investor.companyName || investor.name
          }!`;

          const startupPost = new Post({
            userId: startup._id, // This field is not used by the Post model
            user: startup._id, // This is the correct field for the Post model
            title: "Funding Announcement", // Add required title field
            content: startupPostContent,
            type: "funding_announcement",
            metadata: {
              fundingRequestId: fundingRequest._id,
              bidId: bid._id,
              amount: bid.amount,
              equity: bid.equity,
              investorId: investor._id,
            },
          });
          await startupPost.save();
          console.log("Created startup announcement post");

          // Create a post from the investor's profile
          const investorPostContent = `We're proud to announce our investment of ${
            bid.amount
          } in ${startup.companyName || startup.name}!`;

          const investorPost = new Post({
            userId: investor._id, // This field is not used by the Post model
            user: investor._id, // This is the correct field for the Post model
            title: "Investment Announcement", // Add required title field
            content: investorPostContent,
            type: "investment_announcement",
            metadata: {
              fundingRequestId: fundingRequest._id,
              bidId: bid._id,
              amount: bid.amount,
              equity: bid.equity,
              startupId: startup._id,
            },
          });
          await investorPost.save();
          console.log("Created investor announcement post");

          // Send notifications to both parties
          console.log("Sending success notifications");
          try {
            await sendNotification({
              type: "deal_success",
              recipient: String(startup._id),
              sender: String(investor._id),
              fundingRequestId: String(fundingRequest._id),
              bidId: String(bid._id),
              message: `Congratulations! ${
                investor.companyName || investor.name
              } has successfully invested ${bid.amount} in your startup.`,
              link: `/deal-rooms/${fundingRequest._id}`,
            });

            await sendNotification({
              type: "deal_success",
              recipient: String(investor._id),
              sender: String(startup._id),
              fundingRequestId: String(fundingRequest._id),
              bidId: String(bid._id),
              message: `Congratulations! Your investment of ${bid.amount} in ${
                startup.companyName || startup.name
              } has been accepted.`,
              link: `/deal-rooms/${fundingRequest._id}`,
            });
          } catch (notifyError) {
            console.error("Error sending notifications:", notifyError);
            // Continue even if notification fails
          }

          // We'll keep the deal room for reference rather than deleting it immediately
          // However, we'll mark it as completed by setting its status to "funded"
        } catch (postError) {
          console.error("Error creating announcement posts:", postError);
          // Don't throw the error to avoid affecting the main operation
        }
      }
    } else if (status === "rejected") {
      console.log("Processing rejected bid - sending notification");
      // Send notification to the investor about rejection
      try {
        await sendNotification({
          type: "bid_rejected",
          recipient: investorId,
          sender: userId,
          fundingRequestId: String(fundingRequest._id),
          bidId: String(bid._id),
          message: `Your offer of ${bid.amount} for ${bid.equity}% equity has been rejected.`,
          link: `/deal-rooms/${fundingRequest._id}`,
        });
      } catch (notifyError) {
        console.error("Error sending rejection notification:", notifyError);
      }
    } else if (status === "withdrawn") {
      console.log("Processing withdrawn bid");
      // Send notification about withdrawal
      const recipientId = isInvestor
        ? String(fundingRequest.startupId)
        : investorId;
      const message = isInvestor
        ? `An offer of ${bid.amount} for ${bid.equity}% equity has been withdrawn.`
        : `A counter offer of ${bid.amount} for ${bid.equity}% equity has been withdrawn.`;

      try {
        await sendNotification({
          type: "bid_withdrawn",
          recipient: recipientId,
          sender: userId,
          fundingRequestId: String(fundingRequest._id),
          bidId: String(bid._id),
          message,
          link: `/deal-rooms/${fundingRequest._id}`,
        });
      } catch (notifyError) {
        console.error("Error sending withdrawal notification:", notifyError);
      }
    }

    console.log(`Bid status update complete: ${bidId} => ${status}`);
    return NextResponse.json({
      success: true,
      bid,
      message: `Bid successfully marked as ${status}`,
    });
  } catch (error) {
    console.error("Error updating bid:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to update bid",
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}
