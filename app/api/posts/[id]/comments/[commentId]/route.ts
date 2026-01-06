import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Post from "@/lib/models/Post";
import Comment from "@/lib/models/Comment";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// DELETE /api/posts/[id]/comments/[commentId] - delete a comment
export async function DELETE(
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
    
    // Check if user is allowed to delete the comment
    // Users can delete their own comments or comments on their own posts
    const post = await Post.findById(params.id);
    const isCommentOwner = comment.user.toString() === session.user.id;
    const isPostOwner = post && post.user.toString() === session.user.id;
    
    if (!isCommentOwner && !isPostOwner) {
      return NextResponse.json(
        { error: "Not authorized to delete this comment" },
        { status: 403 }
      );
    }
    
    // Delete comment
    await Comment.findByIdAndDelete(params.commentId);
    
    // Decrement comment count on post
    await Post.findByIdAndUpdate(
      params.id,
      { $inc: { commentCount: -1 } }
    );
    
    // Log for tracking in MongoDB Compass
    console.log(
      `User ${session.user.id} deleted comment ${params.commentId} from post ${params.id}. ` +
      `Comment was made by ${comment.user} and post is owned by ${post?.user}`
    );
    
    return NextResponse.json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return NextResponse.json(
      { error: "Failed to delete comment" },
      { status: 500 }
    );
  }
} 