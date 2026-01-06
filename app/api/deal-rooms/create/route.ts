import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import models from "@/lib/models";

export async function POST(req: NextRequest) {
  try {
    console.log("Starting POST request to /api/deal-rooms/create");
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the user is a startup
    const user = await models.User.findById(session.user.id);
    if (!user || !user.roles.includes("startup")) {
      return NextResponse.json(
        { error: "Only startups can create funding requests" },
        { status: 403 }
      );
    }

    await dbConnect();
    console.log("Connected to database");

    const body = await req.json();
    console.log("Request body:", body);

    const {
      title,
      description,
      amountRequested,
      equityOffered,
      valuation,
      stage,
      expiresAt,
      documents = [],
    } = body;

    // Validate required fields
    if (
      !title ||
      !description ||
      !amountRequested ||
      !equityOffered ||
      !valuation ||
      !stage ||
      !expiresAt
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log("Creating new funding request");

    // Create new funding request
    const newFundingRequest = new models.FundingRequest({
      startupId: session.user.id,
      title,
      description,
      amountRequested,
      equityOffered,
      valuation,
      stage,
      expiresAt: new Date(expiresAt),
      views: 0,
      documents:
        documents?.map((doc: any) => ({
          ...doc,
          uploadedBy: session.user.id,
          uploadedAt: new Date(),
        })) || [],
      bids: [],
    });

    await newFundingRequest.save();
    console.log(
      "Funding request created successfully with ID:",
      newFundingRequest._id
    );

    return NextResponse.json(
      { success: true, fundingRequest: newFundingRequest },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating funding request:", error);
    return NextResponse.json(
      {
        error: "Failed to create funding request",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
