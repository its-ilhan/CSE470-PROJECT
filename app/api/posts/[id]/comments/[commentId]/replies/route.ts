import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Post from "@/lib/models/Post";
import Comment from "@/lib/models/Comment";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { createCommentNotification } from "@/lib/notificationService";

// GET /api/posts/[id]/comments/[commentId]/replies - get replies for a comment
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; commentId: string } }
) {
  try {
    await dbConnect();
    
    // Get query parameters
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    
    // Calculate skip value for pagination
    const skip = (page - 1) * limit;
    
    // Find parent comment
    const parentComment = await Comment.findById(params.commentId);
    
    if (!parentComment) {
      return NextResponse.json(
        { error: "Parent comment not found" },
        { status: 404 }
      );
    }
    
    // Get replies for comment
    const replies = await Comment.find({ parentComment: params.commentId })
      .sort({ createdAt: 1 }) // Oldest first for replies
      .skip(skip)
      .limit(limit)
      .populate("user", "name email image")
      .lean();
    
    // Count total replies
    const total = await Comment.countDocuments({ parentComment: params.commentId });
    
    return NextResponse.json({
      replies,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching replies:", error);
    return NextResponse.json(
      { error: "Failed to fetch replies" },
      { status: 500 }
    );
  }
}

// POST /api/posts/[id]/comments/[commentId]/replies - create a new reply
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string; commentId: string } }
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
    
    // Find parent comment
    const parentComment = await Comment.findById(params.commentId);
    
    if (!parentComment) {
      return NextResponse.json(
        { error: "Parent comment not found" },
        { status: 404 }
      );
    }
    
    // Parse request body
    const { content } = await request.json();
    
    if (!content || content.trim() === '') {
      return NextResponse.json(
        { error: "Reply content is required" },
        { status: 400 }
      );
    }
    
    // Create new reply
    const reply = await Comment.create({
      content,
      post: params.id,
      user: session.user.id,
      parentComment: params.commentId
    });
    
    // Get populated reply for response
    const populatedReply = await Comment.findById(reply._id)
      .populate("user", "name email image")
      .lean();
    
    // Increment comment count on post
    await Post.findByIdAndUpdate(
      params.id,
      { $inc: { commentCount: 1 } }
    );
    
    // Create notification for the parent comment's author
    if (parentComment.user.toString() !== session.user.id) {
      await createCommentNotification(
        parentComment.user.toString(),
        session.user.id,
        params.id
      );
    }
    
    return NextResponse.json(populatedReply, { status: 201 });
  } catch (error) {
    console.error("Error creating reply:", error);
    return NextResponse.json(
      { error: "Failed to create reply" },
      { status: 500 }
    );
  }
} 