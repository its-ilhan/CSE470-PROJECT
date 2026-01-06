import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Post from "@/lib/models/Post";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import User from "@/lib/models/User";

// GET /api/posts - get all posts (with pagination and filters)
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Get query parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const visibility = url.searchParams.get("visibility");
    const userId = url.searchParams.get("userId");

    // Get session for user authentication
    const session = await getServerSession(authOptions);
    const currentUserId = session?.user?.id;

    if (!currentUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Calculate skip value for pagination
    const skip = (page - 1) * limit;

    // Build query
    const query: any = {};

    // Filter by visibility if provided
    if (visibility) {
      query.visibility = visibility;
    }

    // Fetch connections of the logged-in user
    const currentUser = await User.findById(currentUserId).select("connections").lean();
    const connections = currentUser?.connections || [];

    // Filter by user if provided
    if (userId) {
      query.user = userId;
    } else {
      // Include posts from the logged-in user and their connections
      query.$or = [
        { user: currentUserId },
        { user: { $in: connections } }
      ];
    }

    // Get total count for pagination
    const total = await Post.countDocuments(query);

    // Fetch posts with pagination
    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "name email image companyName roles")
      .lean();

    return NextResponse.json({
      posts,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

// POST /api/posts - create a new post
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    // Check if user is authenticated
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    // Parse request body
    const body = await request.json();
    
    // Create new post
    const post = await Post.create({
      ...body,
      user: session.user.id,
    });
    
    // Log for tracking in MongoDB Compass
    console.log(`Created new post with ID: ${post._id} by user: ${session.user.id}`);
    
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
} 