"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Building2,
  Calendar,
  ChevronRight,
  Edit,
  Eye,
  Plus,
  Users,
  Heart,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import PostCard from "@/components/post-card";
import axios from "axios";
import usePostTracking from "@/hooks/usePostTracking";
import { Badge } from "@/components/ui/badge";

interface Post {
  _id: string;
  title: string;
  content: string;
  visibility: string;
  createdAt: string;
  likes: string[];
  likeCount: number;
  commentCount: number;
}

interface DashboardData {
  stats: {
    profileViews: number;
    connections: number;
    activeDealRooms: number;
    pitchDeckViews: number;
  };
  recentMessages: {
    id: string;
    content: string;
    createdAt: string;
    isFromMe: boolean;
    otherParty: {
      id: string;
      name: string;
      image: string;
      companyName: string;
    };
  }[];
  suggestedInvestors: {
    id: string;
    name: string;
    image: string;
    companyName: string;
    investmentFocus: string;
    stage: string;
  }[];
  profileCompletion: {
    percentage: number;
    missingItems: string[];
  };
  user: {
    name: string;
    companyName: string;
  };
}

export default function StartupDashboard() {
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const { trackPostAction } = usePostTracking();

  // Fetch dashboard data when the component mounts
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch both posts and dashboard data in parallel
        const [postsResponse, dashboardResponse] = await Promise.all([
          axios.get("/api/posts?limit=2"),
          axios.get("/api/dashboard/startup"),
        ]);

        setRecentPosts(postsResponse.data.posts);
        setDashboardData(dashboardResponse.data);

        // Track dashboard view for analytics
        trackPostAction("view", undefined, {
          section: "dashboard",
          view: "startup-dashboard",
        });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []); // Remove trackPostAction from dependencies since we only want this to run once on mount

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return "Yesterday";
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
      <main className="flex-1 pt-16 p-4 md:p-6">
        <div className="container mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-slate-600 dark:text-slate-400">
                Welcome back, {dashboardData?.user.name || "Loading..."}! Here's
                what's happening with{" "}
                {dashboardData?.user.companyName || "your startup"}.
              </p>
            </div>
            <div className="flex gap-4">
              <Button asChild>
                <Link href="/profile/startup/edit">
                  <Edit className="mr-2 h-4 w-4" />
                  Complete Profile
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/posts/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Post
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Profile Views
                </CardTitle>
                <Eye className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? "..." : dashboardData?.stats.profileViews || 0}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {loading ? "Loading..." : "Total unique viewers"}
                </p>
              </CardContent>
            </Card>
            <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Connections
                </CardTitle>
                <Users className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? "..." : dashboardData?.stats.connections || 0}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {loading ? "Loading..." : "Active connections"}
                </p>
              </CardContent>
            </Card>
            <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Deal Rooms
                </CardTitle>
                <Building2 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? "..." : dashboardData?.stats.activeDealRooms || 0}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {loading ? "Loading..." : "Ongoing negotiations"}
                </p>
              </CardContent>
            </Card>
            <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Pitch Deck Views
                </CardTitle>
                <BarChart3 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? "..." : dashboardData?.stats.pitchDeckViews || 0}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {loading ? "Loading..." : "Total content views"}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="col-span-1 backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50 md:col-span-2">
              <CardHeader>
                <CardTitle>Suggested Investors</CardTitle>
                <CardDescription>
                  Investors that match your industry and funding stage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loading ? (
                    // Loading skeleton
                    [1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-4 dark:border-slate-700 animate-pulse"
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                          <div className="space-y-1">
                            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
                            <div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
                          </div>
                        </div>
                        <div className="h-8 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
                      </div>
                    ))
                  ) : dashboardData?.suggestedInvestors.length ? (
                    dashboardData.suggestedInvestors.map((investor) => (
                      <div
                        key={investor.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-4 dark:border-slate-700"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={investor.image}
                            alt={investor.name}
                            className="h-12 w-12 rounded-full"
                          />
                          <div>
                            <h3 className="font-semibold">{investor.name}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                              {investor.stage} • {investor.investmentFocus}
                            </p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/profile/investor/${investor.id}`}>
                            Connect
                          </Link>
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        No suggested investors at the moment
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
              <CardHeader>
                <CardTitle>Upcoming Events</CardTitle>
                <CardDescription>
                  Your scheduled meetings and events
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loading ? (
                    // Loading skeleton
                    [1, 2].map((i) => (
                      <div
                        key={i}
                        className="flex gap-4 rounded-lg border border-slate-200 p-4 dark:border-slate-700 animate-pulse"
                      >
                        <div className="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-700 flex-shrink-0"></div>
                        <div className="space-y-1 flex-1">
                          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
                          <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
                          <div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
                        </div>
                      </div>
                    ))
                  ) : (
                    // For now, show placeholder until events API is implemented
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                      <p className="text-muted-foreground">
                        No upcoming events
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Schedule meetings with investors to see them here
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Messages</CardTitle>
                  <CardDescription>Your latest conversations</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="gap-1" asChild>
                  <Link href="/messages">
                    View all <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loading ? (
                    // Loading skeleton
                    [1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="flex items-start gap-4 rounded-lg border border-slate-200 p-4 dark:border-slate-700 animate-pulse"
                      >
                        <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
                            <div className="h-3 w-12 bg-slate-200 dark:bg-slate-700 rounded"></div>
                          </div>
                          <div className="h-4 w-full bg-slate-200 dark:bg-slate-700 rounded"></div>
                          <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-700 rounded"></div>
                        </div>
                      </div>
                    ))
                  ) : dashboardData?.recentMessages.length ? (
                    dashboardData.recentMessages.slice(0, 3).map((message) => (
                      <div
                        key={message.id}
                        className="flex items-start gap-4 rounded-lg border border-slate-200 p-4 dark:border-slate-700"
                      >
                        <img
                          src={message.otherParty.image}
                          alt={message.otherParty.name}
                          className="h-10 w-10 rounded-full"
                        />
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold">
                              {message.otherParty.name}
                            </h3>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {formatTimeAgo(message.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                            {message.isFromMe
                              ? `You: ${message.content}`
                              : message.content}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                      <p className="text-muted-foreground">No messages yet</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Connect with investors to start conversations
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Your Posts</CardTitle>
                  <CardDescription>
                    Recent updates you've shared
                  </CardDescription>
                </div>
                <Button size="sm" className="gap-1" asChild>
                  <Link href="/posts/create">
                    <Plus className="h-4 w-4" /> Create Post
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                {loading ? (
                  // Loading skeleton for posts - fix shaking by using fixed heights
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-slate-200 p-4 dark:border-slate-700 space-y-3 animate-pulse h-[124px]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700 flex-shrink-0"></div>
                          <div className="space-y-1 flex-1">
                            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
                            <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
                          </div>
                        </div>
                        <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-700 rounded"></div>
                        <div className="h-4 w-full bg-slate-200 dark:bg-slate-700 rounded"></div>
                        <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-700 rounded"></div>
                      </div>
                    ))}
                  </div>
                ) : recentPosts.length > 0 ? (
                  <div className="space-y-4">
                    {recentPosts.map((post) => (
                      <div
                        key={post._id}
                        className="rounded-lg border border-slate-200 p-4 dark:border-slate-700 h-[124px] flex flex-col"
                      >
                        <Link
                          href={`/posts/${post._id}`}
                          className="block hover:opacity-80 transition-opacity flex-1"
                        >
                          <h3 className="font-semibold mb-1 line-clamp-1">
                            {post.title}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {post.content}
                          </p>
                          <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto">
                            <div className="flex gap-3">
                              <span className="flex items-center">
                                <Heart className="h-3.5 w-3.5 mr-1" />
                                {post.likeCount}
                              </span>
                              <span className="flex items-center">
                                <MessageSquare className="h-3.5 w-3.5 mr-1" />
                                {post.commentCount}
                              </span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {post.visibility}
                            </Badge>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 h-[248px] flex flex-col items-center justify-center">
                    <p className="text-muted-foreground mb-4">
                      You haven't created any posts yet
                    </p>
                    <Button asChild>
                      <Link href="/posts/create">Create Your First Post</Link>
                    </Button>
                  </div>
                )}

                <div className="mt-4 text-center">
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/posts">View All Posts</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6">
            <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Profile Completion</CardTitle>
                  <CardDescription>
                    Complete your profile to attract more investors
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {loading
                        ? "Loading..."
                        : `${
                            dashboardData?.profileCompletion.percentage || 0
                          }% Complete`}
                    </span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      {loading
                        ? "..."
                        : `${
                            dashboardData?.profileCompletion.missingItems
                              .length || 0
                          } items remaining`}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className="h-2 rounded-full bg-primary transition-all duration-300"
                      style={{
                        width: `${
                          dashboardData?.profileCompletion.percentage || 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="space-y-4">
                  {loading ? (
                    // Loading skeleton
                    [1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-lg border border-slate-200 p-4 dark:border-slate-700 animate-pulse"
                      >
                        <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded"></div>
                        <div className="h-8 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
                      </div>
                    ))
                  ) : dashboardData?.profileCompletion.missingItems.length ? (
                    dashboardData.profileCompletion.missingItems.map(
                      (item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between rounded-lg border border-slate-200 p-4 dark:border-slate-700"
                        >
                          <span className="font-medium">{item}</span>
                          <Button size="sm" asChild>
                            <Link href="/profile/startup/edit">Complete</Link>
                          </Button>
                        </div>
                      )
                    )
                  ) : (
                    <div className="text-center py-8">
                      <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-green-100 dark:bg-green-900 rounded-full">
                        <svg
                          className="w-6 h-6 text-green-600 dark:text-green-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                          ></path>
                        </svg>
                      </div>
                      <p className="font-medium text-green-600 dark:text-green-400">
                        Profile Complete!
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Your profile is looking great
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
