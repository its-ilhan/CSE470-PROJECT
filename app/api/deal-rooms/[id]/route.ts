import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import models from "@/lib/models";
import mongoose from "mongoose";

// Get a specific funding request
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`GET request to /api/deal-rooms/${params.id}`);
    await dbConnect();
    console.log("Connected to database");

    const id = params.id;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid funding request ID" },
        { status: 400 }
      );
    }

    // Find funding request and populate startup and bid data
    const fundingRequest = await models.FundingRequest.findById(id)
      .populate({
        path: "startupId",
        select:
          "name image logo companyName company tagline industry location foundedYear teamSize website metrics team",
      })
      .populate({
        path: "bids",
        populate: {
          path: "investorId",
          select: "name image logo companyName",
        },
      });

    if (!fundingRequest) {
      return NextResponse.json(
        { error: "Funding request not found" },
        { status: 404 }
      );
    }

    // Increment view count
    fundingRequest.views += 1;
    await fundingRequest.save();

    console.log(`Successfully retrieved funding request ${id}`);
    return NextResponse.json({ fundingRequest });
  } catch (error) {
    console.error("Error fetching funding request:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch funding request",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// Update a funding request
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const id = params.id;
    const updates = await req.json();

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid funding request ID" },
        { status: 400 }
      );
    }

    // Find the funding request
    const fundingRequest = await models.FundingRequest.findById(id);

    if (!fundingRequest) {
      return NextResponse.json(
        { error: "Funding request not found" },
        { status: 404 }
      );
    }

    // Check if user is the owner
    if (fundingRequest.startupId.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Only the creator can update this funding request" },
        { status: 403 }
      );
    }

    // Update the funding request
    const updatedFundingRequest = await models.FundingRequest.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return NextResponse.json({ fundingRequest: updatedFundingRequest });
  } catch (error) {
    console.error("Error updating funding request:", error);
    return NextResponse.json(
      { error: "Failed to update funding request" },
      { status: 500 }
    );
  }
}

// Delete a funding request
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const id = params.id;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid funding request ID" },
        { status: 400 }
      );
    }

    // Find the funding request
    const fundingRequest = await models.FundingRequest.findById(id);

    if (!fundingRequest) {
      return NextResponse.json(
        { error: "Funding request not found" },
        { status: 404 }
      );
    }

    // Check if user is the owner
    if (fundingRequest.startupId.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Only the creator can delete this funding request" },
        { status: 403 }
      );
    }

    // Delete the funding request
    await models.FundingRequest.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting funding request:", error);
    return NextResponse.json(
      { error: "Failed to delete funding request" },
      { status: 500 }
    );
  }
}
