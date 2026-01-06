import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Post from "@/lib/models/Post";
import Comment from "@/lib/models/Comment";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// GET /api/posts/[id]/comments - get comments for a post
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    
    // Get query parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    
    // Calculate skip value for pagination
    const skip = (page - 1) * limit;
    
    // Find post
    const post = await Post.findById(params.id);
    
    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }
    
    // Get comments for post
    const comments = await Comment.find({ post: params.id })
      .sort({ createdAt: -1 }) // Newest first
      .skip(skip)
      .limit(limit)
      .populate("user", "name email image")
      .lean();
    
    // Count total comments
    const total = await Comment.countDocuments({ post: params.id });
    
    // Log for tracking in MongoDB Compass
    console.log(`Fetched ${comments.length} comments for post ${params.id}`);
    
    return NextResponse.json({
      comments,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

// POST /api/posts/[id]/comments - create a new comment
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    
    // Find post
    const post = await Post.findById(params.id);
    
    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }
    
    // Parse request body
    const { content } = await request.json();
    
    if (!content || content.trim() === '') {
      return NextResponse.json(
        { error: "Comment content is required" },
        { status: 400 }
      );
    }
    
    // Create new comment
    const comment = await Comment.create({
      content,
      post: params.id,
      user: session.user.id
    });
    
    // Get populated comment for response
    const populatedComment = await Comment.findById(comment._id)
      .populate("user", "name email image")
      .lean();
    
    // Increment comment count on post
    await Post.findByIdAndUpdate(
      params.id,
      { $inc: { commentCount: 1 } }
    );
    
    // Log for tracking in MongoDB Compass
    console.log(`User ${session.user.id} commented on post ${params.id} (owned by ${post.user})`);
    
    return NextResponse.json(populatedComment, { status: 201 });
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 }
    );
  }
} 