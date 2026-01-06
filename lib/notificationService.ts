import dbConnect from "./dbConnect";
import Notification from "./models/Notification";
import { Types } from "mongoose";

/**
 * Create a message notification
 */
export async function createMessageNotification(
  recipientId: string,
  senderId: string,
  content: string
) {
  await dbConnect();

  return Notification.create({
    recipient: recipientId,
    sender: senderId,
    type: "message",
    content,
    read: false,
  });
}

/**
 * Create a connection request notification
 */
export async function createConnectionRequestNotification(
  recipientId: string,
  senderId: string
) {
  await dbConnect();

  return Notification.create({
    recipient: recipientId,
    sender: senderId,
    type: "connection_request",
    content: "sent you a connection request.",
    read: false,
  });
}

/**
 * Create a comment notification
 */
export async function createCommentNotification(
  recipientId: string,
  senderId: string,
  postId: string
) {
  await dbConnect();

  return Notification.create({
    recipient: recipientId,
    sender: senderId,
    type: "comment",
    content: "commented on your post.",
    read: false,
    relatedEntity: {
      type: "post",
      id: new Types.ObjectId(postId),
    },
  });
}

/**
 * Create a like notification
 */
export async function createLikeNotification(
  recipientId: string,
  senderId: string,
  postId: string
) {
  await dbConnect();

  return Notification.create({
    recipient: recipientId,
    sender: senderId,
    type: "like",
    content: "liked your post.",
    read: false,
    relatedEntity: {
      type: "post",
      id: new Types.ObjectId(postId),
    },
  });
}

/**
 * Create a deal room invitation notification
 */
export async function createDealRoomInviteNotification(
  recipientId: string,
  senderId: string,
  dealRoomId: string
) {
  await dbConnect();

  return Notification.create({
    recipient: recipientId,
    sender: senderId,
    type: "deal_room_invite",
    content: "invited you to a deal room.",
    read: false,
    relatedEntity: {
      type: "deal_room",
      id: new Types.ObjectId(dealRoomId),
    },
  });
}

/**
 * Create a bid notification
 */
export async function createBidNotification(
  recipientId: string,
  senderId: string,
  bidId: string,
  fundingRequestId: string
) {
  await dbConnect();

  return Notification.create({
    recipient: recipientId,
    sender: senderId,
    type: "bid",
    content: "placed a bid on your funding request.",
    read: false,
    relatedEntity: {
      type: "bid",
      id: new Types.ObjectId(bidId),
    },
  });
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllNotificationsAsRead(userId: string) {
  await dbConnect();

  return Notification.updateMany(
    { recipient: userId, read: false },
    { read: true }
  );
}

/**
 * Get unread notification count for a user
 */
export async function getUnreadNotificationCount(userId: string) {
  await dbConnect();

  return Notification.countDocuments({
    recipient: userId,
    read: false,
  });
}
