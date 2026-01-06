import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import FundingRequest from "@/lib/models/FundingRequest";

export async function GET(req: NextRequest) {
  try {
    console.log("Starting GET request to /api/deal-rooms/get-all");
    await dbConnect();
    console.log("Connected to database");

    // Get the query parameters for filtering
    const urlParams = new URL(req.url).searchParams;
    const stage = urlParams.get("stage");
    console.log(`Query params - stage: ${stage}`);

    // Build the query
    let query: any = {};

    // Filter by stage if provided
    if (stage && stage !== "all") {
      query.stage = stage;
      console.log(`Filtering by stage: ${stage}`);
    }

    console.log(
      "Executing FundingRequest.find with query:",
      JSON.stringify(query)
    );

    // Get all funding requests with populated startup data, but NO bids to avoid model issues
    const fundingRequests = await FundingRequest.find(query)
      .populate({
        path: "startupId",
        select: "name image companyName company roles",
      })
      .sort({ createdAt: -1 })
      .lean();

    console.log(`Found ${fundingRequests.length} funding requests`);

    // Ensure each request has a bids array even if empty
    for (const request of fundingRequests) {
      if (!request.bids) {
        request.bids = [];
      }
    }

    console.log("Successfully returning funding requests");
    return NextResponse.json({ fundingRequests });
  } catch (error) {
    console.error("Error fetching funding requests:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch funding requests",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
