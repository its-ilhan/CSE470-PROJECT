import mongoose, { Schema, models, model } from "mongoose";

// Define the DealRoomMessage schema
const dealRoomMessageSchema = new Schema(
  {
    fundingRequestId: {
      type: Schema.Types.ObjectId,
      ref: "FundingRequest",
      required: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    attachments: {
      type: [String],
      default: [],
    },
    readBy: {
      type: [Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Use existing model or create a new one
const DealRoomMessage =
  models.DealRoomMessage || model("DealRoomMessage", dealRoomMessageSchema);

export default DealRoomMessage;
