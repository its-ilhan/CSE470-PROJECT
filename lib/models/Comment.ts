import mongoose, { Schema, Document } from "mongoose";

// Define the Comment document interface
export interface IComment extends Document {
  content: string;
  post: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  likes: mongoose.Types.ObjectId[];
  likeCount: number;
  parentComment?: mongoose.Types.ObjectId;
}

// Define the schema
const CommentSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      required: [true, "Comment content is required"],
      trim: true,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: [true, "Post is required"],
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    likes: [{
      type: Schema.Types.ObjectId,
      ref: "User",
    }],
    likeCount: {
      type: Number,
      default: 0,
    },
    parentComment: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Virtual for replies
CommentSchema.virtual('replies', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'parentComment',
  justOne: false,
});

// Create and export the model
export default mongoose.models.Comment || mongoose.model<IComment>("Comment", CommentSchema); 