import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Comment from "@/lib/models/Comment";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { createLikeNotification } from "@/lib/notificationService";
import mongoose from "mongoose";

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

    // Validate ObjectIds
    if (!mongoose.Types.ObjectId.isValid(params.commentId)) {
      return NextResponse.json(
        { error: "Invalid comment ID" },
        { status: 400 }
      );
    }
    
    // Find comment
    const comment = await Comment.findById(params.commentId);
    
    if (!comment) {
      return NextResponse.json(
        { error: "Comment not found" },
        { status: 404 }
      );
    }
    
    // Check if post ID in URL matches comment's post ID
    if (comment.post.toString() !== params.id) {
      return NextResponse.json(
        { error: "Comment does not belong to this post" },
        { status: 400 }
      );
    }
    
    const userId = session.user.id;
    const hasLiked = comment.likes?.includes(userId) || false;
    
    let updatedComment;
    if (hasLiked) {
      // Unlike comment
      updatedComment = await Comment.findByIdAndUpdate(
        params.commentId,
        {
          $pull: { likes: userId },
          $inc: { likeCount: -1 }
        },
        { new: true }
      ).populate("user", "name email image");
    } else {
      // Like comment
      updatedComment = await Comment.findByIdAndUpdate(
        params.commentId,
        {
          $addToSet: { likes: userId },
          $inc: { likeCount: 1 }
        },
        { new: true }
      ).populate("user", "name email image");
      
      // Create notification if the comment is not by the current user
      if (comment.user.toString() !== userId) {
        await createLikeNotification(
          comment.user.toString(),
          userId,
          params.id
        );
      }
    }
    
    if (!updatedComment) {
      return NextResponse.json(
        { error: "Failed to update comment" },
        { status: 500 }
      );
    }
    
    return NextResponse.json(updatedComment);
  } catch (error) {
    console.error("Error liking/unliking comment:", error);
    return NextResponse.json(
      { error: "Failed to like/unlike comment" },
      { status: 500 }
    );
  }
} 