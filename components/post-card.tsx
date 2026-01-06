"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, MessageSquare, Share2, Eye } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import axios from "axios";
import usePostTracking from "@/hooks/usePostTracking";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface PostProps {
  post: {
    _id?: string;
    title: string;
    content: string;
    time?: string;
    createdAt?: string;
    likes?: string[] | number;
    likeCount?: number;
    comments?: number;
    commentCount?: number;
    visibility?: string;
    user?: {
      _id: string;
      name: string;
      email: string;
      image: string;
    };
  };
  userType?: "startup" | "investor";
  showActions?: boolean;
  isStartupProfile?: boolean;
}

export default function PostCard({
  post,
  userType,
  showActions = true,
  isStartupProfile = false,
}: PostProps) {
  const { data: session } = useSession();
  const { toast } = useToast();
  const { trackPostAction } = usePostTracking();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(
    typeof post.likes === "number" ? post.likes : post.likeCount || 0
  );

  // Check if user has liked the post
  useEffect(() => {
    if (session?.user?.id && post._id && Array.isArray(post.likes)) {
      setLiked(post.likes.includes(session.user.id));
    }
  }, [session, post]);

  // Format time based on what's available
  const getFormattedTime = () => {
    if (post.createdAt) {
      // Calculate relative time
      const now = new Date();
      const postDate = new Date(post.createdAt);
      const diffInSeconds = Math.floor(
        (now.getTime() - postDate.getTime()) / 1000
      );

      if (diffInSeconds < 60) {
        return "Just now";
      } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
      } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
      } else if (diffInSeconds < 604800) {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days} ${days === 1 ? "day" : "days"} ago`;
      } else {
        return format(postDate, "MMM d, yyyy");
      }
    }
    return post.time || "";
  };

  // Handle like action
  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session?.user) {
      toast({
        title: "Sign in required",
        description: "You must be signed in to like posts",
        variant: "destructive",
      });
      return;
    }

    if (!post._id) {
      // Handle demo posts that don't have a real ID
      setLiked(!liked);
      setLikeCount(liked ? likeCount - 1 : likeCount + 1);
      return;
    }

    try {
      const response = await axios.post(`/api/posts/${post._id}/like`);

      setLiked(response.data.liked);
      setLikeCount(response.data.likeCount);

      // Track like action in MongoDB Compass
      trackPostAction(response.data.liked ? "like" : "unlike", post._id, {
        postOwner: post.user?._id,
        currentLikeCount: response.data.likeCount,
      });
    } catch (error) {
      console.error("Error liking post:", error);
      toast({
        title: "Error",
        description: "Failed to like post",
        variant: "destructive",
      });
    }
  };

  // Function to get user's initials
  const getInitials = (name: string) => {
    if (!name) return userType === "startup" ? "TN" : "HV";

    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  // Track post view
  const handlePostView = () => {
    if (post._id) {
      trackPostAction("view", post._id);
    }
  };

  return (
    <Card className="overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50 transition-all duration-200 hover:shadow-md">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full">
            {post.user ? (
              <Avatar>
                <AvatarImage src={post.user.image || undefined} />
                <AvatarFallback>{getInitials(post.user.name)}</AvatarFallback>
              </Avatar>
            ) : (
              <img
                src={`/placeholder.svg?height=40&width=40&text=${
                  userType === "startup" ? "TN" : "HV"
                }`}
                alt={userType === "startup" ? "TechNova" : "Horizon Ventures"}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                {post.user?.name ||
                  (userType === "startup" ? "TechNova" : "Horizon Ventures")}
              </h3>
              <div className="flex items-center gap-2">
                {post.visibility && (
                  <Badge variant="outline" className="text-xs">
                    {post.visibility}
                  </Badge>
                )}
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {getFormattedTime()}
                </span>
              </div>
            </div>
            <h4 className="mt-1 font-medium">{post.title}</h4>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
              {post.content}
            </p>
            {showActions && (
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn("h-8 gap-1 px-2", {
                      "text-red-500": liked,
                    })}
                    onClick={handleLike}
                  >
                    {liked ? (
                      <Heart className="h-4 w-4 fill-red-500" />
                    ) : (
                      <Heart className="h-4 w-4" />
                    )}
                    <span className="text-xs">{likeCount}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1 px-2"
                    asChild
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link
                      href={
                        post._id
                          ? `/posts/${post._id}#comments`
                          : `/posts/${post.title
                              .toLowerCase()
                              .replace(/\s+/g, "-")}#comments`
                      }
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span className="text-xs">
                        {post.commentCount || post.comments || 0}
                      </span>
                    </Link>
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 gap-1 px-2">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  onClick={handlePostView}
                >
                  <Link
                    href={
                      post._id
                        ? `/posts/${post._id}`
                        : `/posts/${post.title
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`
                    }
                  >
                    <Eye className="h-3.5 w-3.5 mr-1.5" />
                    View
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
