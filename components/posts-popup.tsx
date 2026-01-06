"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { 
  Plus, 
  Clock, 
  MessageSquare, 
  Share2, 
  Heart, 
  Download, 
  File,
  RefreshCw,
  FileQuestion
} from "lucide-react";
import Link from "next/link";
import axios from "axios";
import { format } from "date-fns";
import { useSession } from "next-auth/react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import usePostTracking from "@/hooks/usePostTracking";

interface Post {
  _id: string;
  title: string;
  content: string;
  visibility: string;
  imageUrl: string | null;
  attachmentUrl: string | null;
  user: {
    _id: string;
    name: string;
    email: string;
    image: string;
  };
  createdAt: string;
  likes: string[];
  likeCount: number;
  commentCount: number;
}

export default function PostsPopup() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { data: session } = useSession();
  const { toast } = useToast();
  const { trackPostAction, trackRefresh } = usePostTracking();

  // Fetch posts function - can be reused for refresh
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/posts?showAll=true&limit=2`);
      setPosts(response.data.posts);
      
      // Track popup view in MongoDB Compass
      trackPostAction('view', undefined, { 
        section: 'posts-popup', 
        postCount: response.data.posts.length
      });
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch posts when dialog opens
  useEffect(() => {
    if (open) {
      fetchPosts();
    }
  }, [open]);

  // Function to refresh posts
  const handleRefresh = () => {
    setRefreshing(true);
    trackRefresh();
    fetchPosts();
  };

  // Function to get user's initials
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  // Function to format date
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "MMM d, yyyy • h:mm a");
  };

  // Function to format relative time
  const getRelativeTime = (dateString: string) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - postDate.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ${days === 1 ? 'day' : 'days'} ago`;
    } else if (diffInSeconds < 2592000) {
      const weeks = Math.floor(diffInSeconds / 604800);
      return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
    } else {
      return format(postDate, "MMM d, yyyy");
    }
  };

  // Function to handle post likes
  const handleLikePost = async (postId: string, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    
    if (!session?.user) {
      toast({
        title: "Sign in required",
        description: "You must be signed in to like posts",
        variant: "destructive",
      });
      return;
    }
    
    try {
      const response = await axios.post(`/api/posts/${postId}/like`);
      
      // Update posts state with the new like status
      setPosts(prevPosts => 
        prevPosts.map(post => 
          post._id === postId 
            ? { 
                ...post, 
                likeCount: response.data.likeCount,
                likes: response.data.post.likes 
              }
            : post
        )
      );
    } catch (error) {
      console.error("Error liking post:", error);
      toast({
        title: "Error",
        description: "Failed to like post",
        variant: "destructive",
      });
    }
  };
  
  // Function to check if user has liked a post
  const hasUserLikedPost = (postLikes: string[]) => {
    return session?.user?.id && postLikes?.includes(session.user.id);
  };

  // Function to track post view
  const handlePostView = (postId: string) => {
    trackPostAction('view', postId);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Clock className="h-4 w-4" />
          Your Posts
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold">Your Posts</h2>
              <p className="text-sm text-muted-foreground">Recent updates you've shared</p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8" 
                onClick={handleRefresh} 
                disabled={refreshing}
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </Button>
              <Button size="sm" asChild>
                <Link href="/posts/create">
                  <Plus className="h-4 w-4 mr-1" />
                  Create Post
                </Link>
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          <CardContent className="p-4">
            <div className="space-y-4">
              {loading ? (
                // Loading state with fixed heights to prevent layout shifts
                <>
                  {Array.from({ length: 2 }).map((_, index: number) => (
                    <div key={index} className="animate-pulse min-h-[124px]">
                      <div className="flex items-center space-x-4 mb-3">
                        <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0"></div>
                        <div className="space-y-2 flex-1">
                          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                          <div className="h-3 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        </div>
                        <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded ml-auto flex-shrink-0"></div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
                        <div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                      </div>
                    </div>
                  ))}
                </>
              ) : posts.length > 0 ? (
                <>
                  {posts.map((post) => (
                    <div key={post._id} className="border-b border-border pb-4 mb-4 last:border-0 last:mb-0 last:pb-0 min-h-[124px]">
                      <div className="flex items-center space-x-4 mb-3">
                        <Avatar className="flex-shrink-0">
                          <AvatarImage src={post.user.image || undefined} />
                          <AvatarFallback>{getInitials(post.user.name)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="font-medium">{post.user.name}</div>
                          <div className="text-xs text-muted-foreground flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {getRelativeTime(post.createdAt)}
                          </div>
                        </div>
                        <Badge variant="outline" className="ml-auto flex-shrink-0">
                          {post.visibility}
                        </Badge>
                      </div>
                      <div className="mb-2 line-clamp-2">
                        <span className="font-semibold">{post.title}</span>
                      </div>
                      <Button
                        variant="link"
                        className="p-0 h-auto text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                        asChild
                        onClick={() => handlePostView(post._id)}
                      >
                        <Link href={`/posts/${post._id}`}>View Post</Link>
                      </Button>
                    </div>
                  ))}
                </>
              ) : (
                <div className="text-center py-8 min-h-[248px] flex flex-col items-center justify-center">
                  <FileQuestion className="h-12 w-12 text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">No posts available</p>
                  <Button
                    variant="link"
                    asChild
                    className="mt-2"
                    onClick={() => trackPostAction('view', undefined, { section: 'create-post-popup' })}
                  >
                    <Link href="/posts/create">Create your first post</Link>
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
          
          <Button variant="outline" className="w-full" asChild onClick={() => trackPostAction('view', undefined, { section: 'all-posts-link' })}>
            <Link href="/posts">View All Posts</Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
} 