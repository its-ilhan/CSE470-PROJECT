import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import User from "@/lib/models/User";
import Post from "@/lib/models/Post";
import Message from "@/lib/models/Message";
import FundingRequest from "@/lib/models/FundingRequest";
import mongoose from "mongoose";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const userId = new mongoose.Types.ObjectId(session.user.id);

    // Get current user data
    const user = await User.findById(userId)
      .populate("connections", "name email image companyName company")
      .populate(
        "connectionRequestsReceived",
        "name email image companyName company"
      );

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get user's posts
    const userPosts = await Post.find({ user: userId }).select(
      "viewCount likes viewHistory"
    );

    // Calculate profile views (sum of all post views + unique viewers)
    let totalPostViews = 0;
    const uniqueViewers = new Set();

    userPosts.forEach((post) => {
      totalPostViews += post.viewCount || 0;
      if (post.viewHistory) {
        post.viewHistory.forEach((view: any) => {
          if (view.userId && view.userId.toString() !== userId.toString()) {
            uniqueViewers.add(view.userId.toString());
          }
        });
      }
    });

    // Get connections count
    const connectionsCount = user.connections.length;

    // Get deal rooms count (funding requests created by this startup)
    const activeDealRooms = await FundingRequest.countDocuments({
      startupId: userId,
      status: { $in: ["active", "pending"] },
    });

    // Calculate pitch deck views (using post views as proxy)
    const pitchDeckViews = totalPostViews;

    // Get recent messages
    const recentMessages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }],
    })
      .populate("sender", "name image companyName")
      .populate("recipient", "name image companyName")
      .sort({ createdAt: -1 })
      .limit(5);

    // Process messages to get conversations
    const processedMessages = recentMessages.map((message) => {
      const isFromMe = message.sender._id.toString() === userId.toString();
      const otherParty = isFromMe ? message.recipient : message.sender;

      return {
        id: message._id,
        content: message.content,
        createdAt: message.createdAt,
        isFromMe,
        otherParty: {
          id: (otherParty as any)._id,
          name: (otherParty as any).name,
          image:
            (otherParty as any).image ||
            `/placeholder.svg?height=40&width=40&text=${
              (otherParty as any).name?.charAt(0) || "U"
            }`,
          companyName: (otherParty as any).companyName,
        },
      };
    });

    // Get suggested investors (users with investor role who are not already connected)
    const connectedIds = user.connections.map((conn: any) => conn._id);
    const suggestedInvestors = await User.find({
      roles: "investor",
      _id: { $nin: [...connectedIds, userId] },
    })
      .select("name image company companyName investmentThesis")
      .limit(3);

    // Profile completion calculation
    const profileFields = {
      basicInfo: !!(user.name && user.email && user.companyName),
      companyDetails: !!(
        user.company?.about &&
        user.company?.industry &&
        user.company?.location
      ),
      product: !!(
        user.product?.productName && user.product?.productDescription
      ),
      team: user.team && user.team.length > 0,
      funding: !!user.company?.fundingStage,
    };

    const completedFields = Object.values(profileFields).filter(Boolean).length;
    const totalFields = Object.keys(profileFields).length;
    const completionPercentage = Math.round(
      (completedFields / totalFields) * 100
    );

    const missingItems = [];
    if (!profileFields.companyDetails)
      missingItems.push("Complete company details");
    if (!profileFields.product) missingItems.push("Add product information");
    if (!profileFields.team) missingItems.push("Add team members");
    if (!profileFields.funding) missingItems.push("Set funding stage");

    return NextResponse.json({
      stats: {
        profileViews: uniqueViewers.size,
        connections: connectionsCount,
        activeDealRooms,
        pitchDeckViews,
      },
      recentMessages: processedMessages,
      suggestedInvestors: suggestedInvestors.map((investor) => ({
        id: investor._id,
        name: investor.name,
        image:
          investor.image ||
          `/placeholder.svg?height=48&width=48&text=${
            investor.name?.charAt(0) || "I"
          }`,
        companyName: investor.companyName,
        investmentFocus:
          investor.company?.investmentFocus ||
          investor.investmentThesis?.focusAreas?.join(", ") ||
          "General Investment",
        stage: investor.investmentThesis?.stage || "All Stages",
      })),
      profileCompletion: {
        percentage: completionPercentage,
        missingItems: missingItems.slice(0, 3), // Show max 3 missing items
      },
      user: {
        name: user.name,
        companyName: user.companyName,
      },
    });
  } catch (error) {
    console.error("Error fetching startup dashboard data:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}
