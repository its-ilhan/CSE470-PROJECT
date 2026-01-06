import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User, { IUser } from "@/lib/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Get query parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "12");
    const query = url.searchParams.get("query") || "";
    const type = url.searchParams.get("type") || "all";
    const industry = url.searchParams.get("industry");
    const stage = url.searchParams.get("stage");
    const location = url.searchParams.get("location");
    const focus = url.searchParams.get("focus");
    const sort = url.searchParams.get("sort") || "relevance";

    // Get session for user authentication
    const session = await getServerSession(authOptions);

    // Calculate skip value for pagination
    const skip = (page - 1) * limit;

    // Build query
    const searchQuery: any = {};

    // Filter by type (startup or investor)
    if (type !== "all") {
      searchQuery["roles"] = type === "startups" ? "startup" : "investor";
    }

    // Filter by search query - improved to search across more fields
    if (query) {
      searchQuery["$or"] = [
        { companyName: { $regex: query, $options: "i" } },
        { name: { $regex: query, $options: "i" } },
        { "company.tagline": { $regex: query, $options: "i" } },
        { "company.about": { $regex: query, $options: "i" } },
        { "company.description": { $regex: query, $options: "i" } },
        { "company.location": { $regex: query, $options: "i" } },
        { "company.mission": { $regex: query, $options: "i" } },
        { bio: { $regex: query, $options: "i" } },
      ];
    }

    // Apply filters
    if (industry) {
      // Handle comma-separated industry values
      const industries = industry.split(",");
      if (industries.length > 1) {
        searchQuery["company.industry"] = {
          $in: industries.map((ind) => new RegExp(ind, "i")),
        };
      } else {
        searchQuery["company.industry"] = { $regex: industry, $options: "i" };
      }
    }

    if (stage) {
      // Handle comma-separated stage values
      const stages = stage.split(",");
      if (stages.length > 1) {
        searchQuery["company.fundingStage"] = {
          $in: stages.map((s) => new RegExp(s, "i")),
        };
      } else {
        searchQuery["company.fundingStage"] = { $regex: stage, $options: "i" };
      }
    }

    if (location) {
      // Handle comma-separated location values
      const locations = location.split(",");
      if (locations.length > 1) {
        searchQuery["company.location"] = {
          $in: locations.map((loc) => new RegExp(loc, "i")),
        };
      } else {
        searchQuery["company.location"] = { $regex: location, $options: "i" };
      }
    }

    if (focus) {
      searchQuery["company.investmentFocus"] = { $regex: focus, $options: "i" };
    }

    // Determine sort order
    let sortOptions: any = {};

    switch (sort) {
      case "newest":
        sortOptions = { createdAt: -1 };
        break;
      case "oldest":
        sortOptions = { createdAt: 1 };
        break;
      case "funding-high":
        sortOptions = { "company.assetUnderManagement": -1 };
        break;
      case "funding-low":
        sortOptions = { "company.assetUnderManagement": 1 };
        break;
      case "portfolio-large":
        sortOptions = { "company.portfolioSize": -1 };
        break;
      case "portfolio-small":
        sortOptions = { "company.portfolioSize": 1 };
        break;
      default:
        sortOptions = { companyName: 1 };
    }

    // Get users
    const users = await User.find(searchQuery)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .select("-password -__v");

    // Count total documents for pagination info
    const total = await User.countDocuments(searchQuery);

    // Split result by role if type is 'all'
    let startups: IUser[] = [];
    let investors: IUser[] = [];

    if (type === "all") {
      startups = users.filter((user) => user.roles.includes("startup"));
      investors = users.filter((user) => user.roles.includes("investor"));
    } else {
      if (type === "startups") {
        startups = users;
      } else {
        investors = users;
      }
    }

    return NextResponse.json({
      success: true,
      startups,
      investors,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
