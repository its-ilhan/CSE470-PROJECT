import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import User from "@/lib/models/User";
import dbConnect from "@/lib/dbConnect";
import { createConnectionRequestNotification } from "@/lib/notificationService";
import Notification from "@/lib/models/Notification";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        const { targetUserId, action } = await req.json();
        const currentUser = await User.findById(session.user.id);
        const targetUser = await User.findById(targetUserId);

        if (!currentUser || !targetUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        switch (action) {
            case "send_request":
                // Check if request already exists
                if (currentUser.connectionRequestsSent.includes(targetUserId) ||
                    targetUser.connectionRequestsReceived.includes(session.user.id)) {
                    return NextResponse.json({ error: "Connection request already sent" }, { status: 400 });
                }

                // Add to sent and received requests
                currentUser.connectionRequestsSent.push(targetUserId);
                targetUser.connectionRequestsReceived.push(session.user.id);
                await Promise.all([currentUser.save(), targetUser.save()]);

                // Create notification for the recipient
                await createConnectionRequestNotification(targetUserId, session.user.id);
                break;

            case "accept_request":
                // Verify request exists
                if (!targetUser.connectionRequestsSent.includes(session.user.id) ||
                    !currentUser.connectionRequestsReceived.includes(targetUserId)) {
                    return NextResponse.json({ error: "Connection request not found" }, { status: 400 });
                }

                // Remove from requests
                currentUser.connectionRequestsReceived = currentUser.connectionRequestsReceived.filter(
                    id => id.toString() !== targetUserId
                );
                targetUser.connectionRequestsSent = targetUser.connectionRequestsSent.filter(
                    id => id.toString() !== session.user.id
                );

                // Add to connections
                currentUser.connections.push(targetUserId);
                targetUser.connections.push(session.user.id);
                await Promise.all([currentUser.save(), targetUser.save()]);

                // Create notification for the sender that their request was accepted
                await Notification.create({
                    recipient: targetUserId,
                    sender: session.user.id,
                    type: "connection_request",
                    content: `${currentUser.name} accepted your connection request`,
                    read: false,
                });
                break;

            case "decline_request":
                // Remove from requests
                currentUser.connectionRequestsReceived = currentUser.connectionRequestsReceived.filter(
                    id => id.toString() !== targetUserId
                );
                targetUser.connectionRequestsSent = targetUser.connectionRequestsSent.filter(
                    id => id.toString() !== session.user.id
                );
                await Promise.all([currentUser.save(), targetUser.save()]);
                break;

            case "remove_connection":
                // Remove from connections
                currentUser.connections = currentUser.connections.filter(
                    id => id.toString() !== targetUserId
                );
                targetUser.connections = targetUser.connections.filter(
                    id => id.toString() !== session.user.id
                );
                await Promise.all([currentUser.save(), targetUser.save()]);
                break;

            case "cancel_request":
                // Remove from sent and received requests
                currentUser.connectionRequestsSent = currentUser.connectionRequestsSent.filter(
                    id => id.toString() !== targetUserId
                );
                targetUser.connectionRequestsReceived = targetUser.connectionRequestsReceived.filter(
                    id => id.toString() !== session.user.id
                );
                await Promise.all([currentUser.save(), targetUser.save()]);
                break;

            default:
                return NextResponse.json({ error: "Invalid action" }, { status: 400 });
        }

        return NextResponse.json({ message: "Success" });
    } catch (error) {
        console.error("Connection error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        const user = await User.findById(session.user.id)
            .populate("connections", "name email image companyName")
            .populate("connectionRequestsReceived", "name email image companyName")
            .populate("connectionRequestsSent", "name email image companyName");

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json({
            connections: user.connections,
            receivedRequests: user.connectionRequestsReceived,
            sentRequests: user.connectionRequestsSent
        });
    } catch (error) {
        console.error("Get connections error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
} 