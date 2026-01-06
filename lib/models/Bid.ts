import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBid extends Document {
  investorId: mongoose.Types.ObjectId;
  fundingRequestId: mongoose.Types.ObjectId;
  amount: string;
  equity: string;
  valuation: string;
  message: string;
  terms: string[];
  status: "pending" | "accepted" | "rejected" | "withdrawn";
  parentBidId?: mongoose.Types.ObjectId; // Reference to parent bid (for counter-offers)
  isCounterOffer: boolean;
  counterOfferedBy?: mongoose.Types.ObjectId; // User who made the counter-offer
  createdAt: Date;
  updatedAt: Date;
}

const BidSchema = new Schema<IBid>(
  {
    investorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    fundingRequestId: {
      type: Schema.Types.ObjectId,
      ref: "FundingRequest",
      required: true,
    },
    amount: { type: String, required: true },
    equity: { type: String, required: true },
    valuation: { type: String, required: true },
    message: { type: String, required: true },
    terms: [String],
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "withdrawn"],
      default: "pending",
    },
    parentBidId: { type: Schema.Types.ObjectId, ref: "Bid" },
    isCounterOffer: { type: Boolean, default: false },
    counterOfferedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Index for efficient querying
BidSchema.index({ fundingRequestId: 1, status: 1 });
BidSchema.index({ investorId: 1, status: 1 });

const Bid: Model<IBid> =
  mongoose.models.Bid || mongoose.model<IBid>("Bid", BidSchema);

export default Bid;
