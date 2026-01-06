import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Post from "@/lib/models/Post";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import mongoose from "mongoose";

// Create a tracking schema for MongoDB Compass
const trackingSchema = new mongoose.Schema({
  action: String,
  postId: String,
  userId: String,
  userEmail: String,
  details: Object,
  timestamp: { type: Date, default: Date.now },
  logMessage: String
}, { timestamps: true });

// Check if model exists already to prevent recompiling error
const TrackingLog = mongoose.models.TrackingLog || mongoose.model('TrackingLog', trackingSchema);

export async function POST(req: NextRequest) {
  try {
    // Get the current user session
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { action, postId, details } = await req.json();

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    // Connect to database
    await dbConnect();

    let logMessage = "";
    let result = null;
    const timestamp = new Date().toISOString();

    switch (action) {
      case "view":
        // Log post view
        logMessage = `User ${userId} viewed post ${postId}`;
        console.log(logMessage);
        
        // Update view count in post document and track viewer
        if (postId) {
          result = await Post.findByIdAndUpdate(
            postId,
            { 
              $inc: { viewCount: 1 },
              $set: { lastViewed: new Date() },
              $push: { 
                viewHistory: { 
                  userId: userId,
                  timestamp: new Date()
                } 
              }
            },
            { new: true }
          );
        }
        break;
        
      case "like":
        // Log post like
        logMessage = `User ${userId} liked post ${postId}`;
        if (details?.postOwner && details.postOwner !== userId) {
          logMessage += ` (owned by user ${details.postOwner})`;
        }
        if (details?.currentLikeCount) {
          logMessage += ` - Total likes: ${details.currentLikeCount}`;
        }
        console.log(logMessage);
        
        if (postId) {
          result = await Post.findByIdAndUpdate(
            postId,
            { 
              $addToSet: { likes: userId },
              $inc: { likeCount: 1 }
            },
            { new: true }
          );
        }
        break;
        
      case "unlike":
        // Log post unlike
        logMessage = `User ${userId} unliked post ${postId}`;
        if (details?.postOwner && details.postOwner !== userId) {
          logMessage += ` (owned by user ${details.postOwner})`;
        }
        if (details?.currentLikeCount) {
          logMessage += ` - Total likes: ${details.currentLikeCount}`;
        }
        console.log(logMessage);
        
        if (postId) {
          result = await Post.findByIdAndUpdate(
            postId,
            { 
              $pull: { likes: userId },
              $inc: { likeCount: -1 }
            },
            { new: true }
          );
        }
        break;
        
      case "comment":
        // Log new comment
        logMessage = `User ${userId} commented on post ${postId}`;
        if (details?.postOwner && details.postOwner !== userId) {
          logMessage += ` (owned by user ${details.postOwner})`;
        }
        if (details?.commentId) {
          logMessage += ` - Comment ID: ${details.commentId}`;
        }
        if (details?.commentContent) {
          // Truncate long comments in logs
          const truncatedContent = details.commentContent.length > 50
            ? `${details.commentContent.substring(0, 50)}...`
            : details.commentContent;
          logMessage += ` - Content: "${truncatedContent}"`;
        }
        console.log(logMessage);
        break;
        
      case "delete_comment":
        // Log comment deletion
        logMessage = `User ${userId} deleted comment ${details?.commentId} from post ${postId}`;
        if (details?.commentOwner) {
          logMessage += ` (comment was made by user ${details.commentOwner})`;
        }
        if (details?.postOwner) {
          logMessage += ` (post is owned by user ${details.postOwner})`;
        }
        console.log(logMessage);
        break;
        
      case "view_comments":
        // Log comments view
        logMessage = `User ${userId} viewed comments on post ${postId}`;
        if (details?.commentCount) {
          logMessage += ` - Total comments: ${details.commentCount}`;
        }
        console.log(logMessage);
        break;
        
      case "search":
        // Log search query
        logMessage = `User ${userId} searched posts with query: ${details?.query || "N/A"}`;
        console.log(logMessage);
        break;
        
      case "sort":
        // Log sort action
        logMessage = `User ${userId} sorted posts by: ${details?.sortBy || "N/A"}`;
        console.log(logMessage);
        break;
        
      case "filter":
        // Log filter action
        logMessage = `User ${userId} filtered posts by: ${details?.filter || "N/A"}`;
        console.log(logMessage);
        break;
        
      case "refresh":
        // Log refresh action
        logMessage = `User ${userId} refreshed posts`;
        console.log(logMessage);
        break;
        
      default:
        logMessage = `User ${userId} performed unknown action: ${action}`;
        console.log(logMessage);
    }

    // Log to MongoDB for MongoDB Compass tracking
    const trackingEntry = new TrackingLog({
      action,
      postId,
      userId,
      userEmail: session.user.email,
      details,
      timestamp,
      logMessage
    });
    
    await trackingEntry.save();

    return NextResponse.json({ 
      success: true, 
      message: "Action tracked successfully",
      logMessage,
      result,
      tracking_id: trackingEntry._id
    });
    
  } catch (error) {
    console.error("Error tracking post action:", error);
    return NextResponse.json(
      { error: "Failed to track post action" },
      { status: 500 }
    );
  }
} 