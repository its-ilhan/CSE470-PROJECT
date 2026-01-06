import mongoose, { Schema, Document } from "mongoose";

// Define the Post document interface
export interface IPost extends Document {
  title: string;
  content: string;
  user: mongoose.Types.ObjectId;
  visibility: "public" | "connections" | "private";
  createdAt: Date;
  imageUrl?: string;
  attachmentUrl?: string;
  viewCount?: number;
  likes: mongoose.Types.ObjectId[];
  likeCount: number;
  commentCount: number;
  shareCount?: number;
  lastViewed?: Date;
  viewHistory?: Array<{
    userId: mongoose.Types.ObjectId;
    timestamp: Date;
  }>;
  engagementScore?: number;
  type?: string; // Add type for special posts like funding announcements
  metadata?: any; // Add metadata for storing related data
  userId?: mongoose.Types.ObjectId; // Add backward compatibility
}

// Define the schema
const PostSchema = new Schema<IPost>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    visibility: {
      type: String,
      enum: ["public", "connections", "private"],
      default: "public",
    },
    imageUrl: {
      type: String,
      default: null,
    },
    attachmentUrl: {
      type: String,
      default: null,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    likeCount: {
      type: Number,
      default: 0,
    },
    commentCount: {
      type: Number,
      default: 0,
    },
    shareCount: {
      type: Number,
      default: 0,
    },
    lastViewed: {
      type: Date,
      default: null,
    },
    viewHistory: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    engagementScore: {
      type: Number,
      default: 0,
    },
    // Add support for special post types
    type: {
      type: String,
      enum: [
        "regular",
        "funding_announcement",
        "investment_announcement",
        "milestone",
        "hiring",
        "product_launch",
      ],
      default: "regular",
    },
    // Add metadata for storing related information
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    // For backward compatibility
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Pre-save hook to copy userId to user if only userId is provided
PostSchema.pre("save", function (next) {
  // If user is not set but userId is, use userId for user
  if (!this.user && this.userId) {
    this.user = this.userId;
  }
  next();
});

// Virtual for comments
PostSchema.virtual("comments", {
  ref: "Comment",
  localField: "_id",
  foreignField: "post",
  justOne: false,
});

// Pre-save middleware to calculate engagement score
PostSchema.pre("save", function (next) {
  // Simple engagement score calculation:
  // viewCount * 1 + likeCount * 5 + commentCount * 10 + shareCount * 15
  this.engagementScore =
    (this.viewCount || 0) +
    (this.likeCount || 0) * 5 +
    (this.commentCount || 0) * 10 +
    (this.shareCount || 0) * 15;

  next();
});

// Create and export the model
export default mongoose.models.Post ||
  mongoose.model<IPost>("Post", PostSchema);
