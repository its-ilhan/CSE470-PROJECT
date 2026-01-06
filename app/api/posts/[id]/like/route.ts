import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Post from "@/lib/models/Post";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// POST /api/posts/[id]/like - like or unlike a post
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
    
    const userId = session.user.id;
    const { id: postId } = await params;
    
    // Find the post
    const post = await Post.findById(postId);
    
    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }
    
    // Check if the user has already liked the post
    const alreadyLiked = post.likes.some(
      (id: any) => id.toString() === userId
    );
    
    let updatedPost;
    
    if (alreadyLiked) {
      // Unlike: Remove user from likes array and decrement likeCount
      updatedPost = await Post.findByIdAndUpdate(
        postId,
        { 
          $pull: { likes: userId },
          $inc: { likeCount: -1 }
        },
        { new: true }
      ).populate("user", "name email image");
      
      // Log for tracking in MongoDB Compass
      console.log(`User ${userId} unliked post ${postId}`);
    } else {
      // Like: Add user to likes array and increment likeCount
      updatedPost = await Post.findByIdAndUpdate(
        postId,
        { 
          $addToSet: { likes: userId },
          $inc: { likeCount: 1 }
        },
        { new: true }
      ).populate("user", "name email image");
      
      // Log for tracking in MongoDB Compass
      console.log(`User ${userId} liked post ${postId}`);
    }
    
    return NextResponse.json({
      message: alreadyLiked ? "Post unliked" : "Post liked",
      liked: !alreadyLiked,
      likeCount: updatedPost.likeCount,
      post: updatedPost
    });
    
  } catch (error) {
    console.error("Error liking/unliking post:", error);
    return NextResponse.json(
      { error: "Failed to like/unlike post" },
      { status: 500 }
    );
  }
}

// GET /api/posts/[id]/like - check if user has liked a post
export async function GET(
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
    
    const userId = session.user.id;
    const { id: postId } = await params;
    
    // Find the post
    const post = await Post.findById(postId);
    
    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }
    
    // Check if user has liked the post
    const hasLiked = post.likes.some(
      (id: any) => id.toString() === userId
    );
    
    return NextResponse.json({
      liked: hasLiked,
      likeCount: post.likeCount
    });
    
  } catch (error) {
    console.error("Error checking like status:", error);
    return NextResponse.json(
      { error: "Failed to check like status" },
      { status: 500 }
    );
  }
} 