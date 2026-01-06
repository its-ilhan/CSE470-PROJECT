import Notification from "@/lib/models/Notification";
import { Types } from "mongoose";

interface NotificationParams {
  type: string;
  recipient: Types.ObjectId | string;
  sender: Types.ObjectId | string;
  fundingRequestId?: Types.ObjectId | string;
  bidId?: Types.ObjectId | string;
  message: string;
  link?: string;
}

// Define typescript interface for notification data
interface NotificationData {
  recipient: Types.ObjectId;
  type: string;
  sender: Types.ObjectId;
  content: string;
  read: boolean;
  link?: string;
  relatedEntity?: {
    type:
      | "post"
      | "deal_room"
      | "comment"
      | "bid"
      | "funding_request"
      | "message";
    id: Types.ObjectId;
  };
}

export async function sendNotification({
  type,
  recipient,
  sender,
  fundingRequestId,
  bidId,
  message,
  link,
}: NotificationParams) {
  try {
    // Map our parameters to the Notification model structure
    const notificationData: NotificationData = {
      recipient:
        typeof recipient === "string"
          ? new Types.ObjectId(recipient)
          : recipient,
      type: mapType(type), // Convert to enum value expected by model
      sender: typeof sender === "string" ? new Types.ObjectId(sender) : sender,
      content: message, // Use content instead of message
      read: false,
    };

    // Add link if provided
    if (link) {
      notificationData.link = link;
    }

    // Add relatedEntity if we have specific entities
    if (fundingRequestId || bidId) {
      if (fundingRequestId) {
        notificationData.relatedEntity = {
          type: "funding_request",
          id:
            typeof fundingRequestId === "string"
              ? new Types.ObjectId(fundingRequestId)
              : fundingRequestId,
        };
      } else if (bidId) {
        notificationData.relatedEntity = {
          type: "bid",
          id: typeof bidId === "string" ? new Types.ObjectId(bidId) : bidId,
        };
      }
    }

    const notification = new Notification(notificationData);

    await notification.save();
    return notification;
  } catch (error) {
    console.error("Error sending notification:", error);
    // In development, don't throw to avoid breaking functionality
    if (process.env.NODE_ENV !== "development") {
      throw error;
    }
    return null;
  }
}

// Helper function to map our type strings to Notification model enum values
function mapType(type: string): string {
  const typeMap: Record<string, string> = {
    new_bid: "bid",
    counter_offer: "bid",
    bid_accepted: "bid",
    bid_rejected: "bid",
    new_message: "message",
    connection_request: "connection_request",
    deal_room_invite: "deal_room_invite",
    post_mention: "post_mention",
    comment: "comment",
    like: "like",
  };

  return typeMap[type] || type;
}
