"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Plus, Clock, MessageSquare, Heart, ChevronDown, RefreshCw, Filter } from "lucide-react"
import MainNavbar from "@/components/main-navbar"
import Link from "next/link"
import axios from "axios"
import { format } from "date-fns"
import { useSession } from "next-auth/react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/components/ui/use-toast"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import usePostTracking from "@/hooks/usePostTracking"

interface Post {
	_id: string
	title: string
	content: string
	visibility: string
	imageUrl: string | null
	attachmentUrl: string | null
	user: {
		_id: string
		name: string
		email: string
		image: string
	}
	createdAt: string
	likes: string[]
	likeCount: number
	viewCount: number
	commentCount: number
  engagementScore: number
}

export default function AllPostsPage() {
	const [posts, setPosts] = useState<Post[]>([])
	const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("all")
	const [sortBy, setSortBy] = useState("newest")
	const [page, setPage] = useState(1)
	const [totalPages, setTotalPages] = useState(1)
	const [refreshing, setRefreshing] = useState(false)
	const { data: session } = useSession()
	const { toast } = useToast()
  const { trackPostAction, trackSort, trackFilter, trackRefresh } = usePostTracking()

	// Function to fetch posts
	const fetchPosts = async (resetPage = false) => {
		try {
			if (resetPage) {
				setPage(1)
			}
			
			const currentPage = resetPage ? 1 : page
			setLoading(true)
			
			// Determine visibility filter
			const visibility = activeTab === "all" ? "" : activeTab
			
			// Build query parameters
			const params = new URLSearchParams()
			if (visibility) params.append("visibility", visibility)
			params.append("page", currentPage.toString())
			params.append("limit", "10")
			params.append("showAll", "true") // Show all users' posts
			
			// Fetch posts from API
			const response = await axios.get(`/api/posts?${params.toString()}`)
			
			// Update state with fetched posts (ensure it's always an array)
			const fetchedPosts: Post[] = Array.isArray(response.data?.posts) ? response.data.posts : []
			
			// Set pagination data
			setTotalPages(response.data?.pagination?.pages || 1)
			
			// Sort posts before setting state
			let postsToSet = fetchedPosts
			if (resetPage || currentPage === 1) {
				postsToSet = fetchedPosts
			} else {
				// For pagination, we'll combine in the setPosts callback
				setPosts((prev) => {
					const combined = [...(prev || []), ...fetchedPosts]
					// Sort the combined array
					const sorted = [...combined]
					sorted.sort((a, b) => {
						switch (sortBy) {
							case "newest":
								return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
							case "oldest":
								return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
							case "most_engagement":
								return (b.engagementScore || 0) - (a.engagementScore || 0)
							case "most_comments":
								return b.commentCount - a.commentCount
							case "most_likes":
								return b.likeCount - a.likeCount
							default:
								return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
						}
					})
					return sorted
				})
				return response.data
			}
			
			// Sort and set posts for first page or reset
			if (postsToSet.length > 0) {
				sortPosts(postsToSet, sortBy)
			} else {
				setPosts([])
			}
			
			// Track post fetching in MongoDB Compass
      if (visibility) {
        trackFilter(visibility)
      }
      
			return response.data
		} catch (error) {
			console.error("Error fetching posts:", error)
			// Ensure posts is always an array, even on error
			if (resetPage || page === 1) {
				setPosts([])
			}
			toast({
				title: "Error",
				description: "Failed to load posts. Please try again.",
				variant: "destructive",
			})
			return null
		} finally {
			setLoading(false)
			setRefreshing(false)
		}
	}

	// Run fetch posts when tab or page changes
	useEffect(() => {
		fetchPosts(true)
	}, [activeTab, sortBy])

	// Function to handle refresh
	const handleRefresh = () => {
		setRefreshing(true)
		trackRefresh()
		fetchPosts(true)
	}

	// Function to load more posts
	const loadMorePosts = () => {
		if (page < totalPages) {
			setPage(prevPage => prevPage + 1)
			fetchPosts(false)
		}
	}

	// Function to sort posts
	const sortPosts = (postsToSort: Post[], sortType: string) => {
		const sortedPosts = [...postsToSort]
		
		switch (sortType) {
			case "newest":
				sortedPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
				break
			case "oldest":
				sortedPosts.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
				break
      case "most_engagement":
        sortedPosts.sort((a, b) => (b.engagementScore || 0) - (a.engagementScore || 0))
        break
      case "most_comments":
        sortedPosts.sort((a, b) => b.commentCount - a.commentCount)
        break
      case "most_likes":
        sortedPosts.sort((a, b) => b.likeCount - a.likeCount)
        break
			default:
				// Default to newest first
				sortedPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
		}
		
		setPosts(sortedPosts)
	}

	// Function to handle sort change
	const handleSortChange = (value: string) => {
		setSortBy(value)
		trackSort(value)
	}

	// Function to get user's initials
	const getInitials = (name: string) => {
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
	}

	// Function to format relative time
	const getRelativeTime = (dateString: string) => {
		const now = new Date()
		const postDate = new Date(dateString)
		const diffInSeconds = Math.floor((now.getTime() - postDate.getTime()) / 1000)
		
		if (diffInSeconds < 60) {
			return 'Just now'
		} else if (diffInSeconds < 3600) {
			const minutes = Math.floor(diffInSeconds / 60)
			return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`
		} else if (diffInSeconds < 86400) {
			const hours = Math.floor(diffInSeconds / 3600)
			return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
		} else if (diffInSeconds < 604800) {
			const days = Math.floor(diffInSeconds / 86400)
			return `${days} ${days === 1 ? 'day' : 'days'} ago`
		} else if (diffInSeconds < 2592000) {
			const weeks = Math.floor(diffInSeconds / 604800)
			return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`
		} else {
			return format(postDate, "MMM d, yyyy")
		}
	}

	// Function to handle post like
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
      
      // Track post like/unlike action for analytics
      trackPostAction(
        response.data.liked ? 'like' : 'unlike',
        postId,
        {
          postOwner: response.data.post.user._id,
          currentLikeCount: response.data.likeCount
        }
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

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
			<MainNavbar />

      <main className="flex-1 pt-16 p-4 md:p-6">
				<div className="container mx-auto max-w-4xl">
					<div className="mb-4 md:mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
						<h1 className="text-2xl font-bold">All Posts</h1>
						<div className="flex gap-2">
							<Button 
								variant="outline" 
								size="icon" 
								className="h-9 w-9"
								onClick={handleRefresh}
								disabled={refreshing}
							>
								<RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
							</Button>
            <Button asChild>
              <Link href="/posts/create">
									<Plus className="h-4 w-4 mr-2" />
                Create Post
              </Link>
            </Button>
          </div>
        </div>

					<div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
						<Tabs
							defaultValue="all"
							value={activeTab}
							onValueChange={setActiveTab}
							className="w-full sm:w-auto"
						>
							<TabsList className="w-full sm:w-auto">
								<TabsTrigger value="all" className="flex-1">
									All Posts
								</TabsTrigger>
								<TabsTrigger value="public" className="flex-1">
									Public
								</TabsTrigger>
								<TabsTrigger value="connections" className="flex-1">
									Connections
								</TabsTrigger>
								<TabsTrigger value="private" className="flex-1">
									Private
								</TabsTrigger>
              </TabsList>
            </Tabs>

						<div className="w-full sm:w-[200px]">
							<Select
								value={sortBy}
								onValueChange={handleSortChange}
							>
								<SelectTrigger>
									<SelectValue placeholder="Sort by" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="newest">
										<div className="flex items-center">
											<Clock className="mr-2 h-4 w-4" />
											Newest first
										</div>
									</SelectItem>
									<SelectItem value="oldest">
										<div className="flex items-center">
											<Clock className="mr-2 h-4 w-4" />
											Oldest first
										</div>
									</SelectItem>
                  <SelectItem value="most_engagement">
										<div className="flex items-center">
											<Filter className="mr-2 h-4 w-4" />
											Most engagement
										</div>
									</SelectItem>
                  <SelectItem value="most_likes">
										<div className="flex items-center">
											<Heart className="mr-2 h-4 w-4" />
											Most likes
										</div>
									</SelectItem>
                  <SelectItem value="most_comments">
										<div className="flex items-center">
											<MessageSquare className="mr-2 h-4 w-4" />
											Most comments
										</div>
									</SelectItem>
								</SelectContent>
							</Select>
            </div>
          </div>

					<div className="space-y-4">
						{loading && page === 1 ? (
							// Loading state with fixed heights to prevent layout shifts
							Array.from({ length: 3 }).map((_, index) => (
								<Card key={index} className="animate-pulse min-h-[220px]">
									<CardHeader className="pb-2">
										<div className="flex items-center space-x-4">
											<div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0"></div>
											<div className="space-y-2 flex-1">
												<div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
												<div className="h-3 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
											</div>
											<div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded ml-auto flex-shrink-0"></div>
										</div>
										<div className="h-5 w-full bg-gray-200 dark:bg-gray-700 rounded mt-2"></div>
									</CardHeader>
									<CardContent className="pt-2 pb-2">
										<div className="space-y-2">
											<div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
											<div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
											<div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-700 rounded"></div>
										</div>
									</CardContent>
								</Card>
							))
						) : posts && posts.length > 0 ? (
							<>
								{posts.map((post) => (
									<Card key={post._id} className="overflow-hidden min-h-[220px]">
										<CardHeader className="pb-2">
											<div className="flex items-center space-x-4">
												<Avatar className="flex-shrink-0">
													<AvatarImage src={post.user.image || undefined} />
													<AvatarFallback>
														{getInitials(post.user.name)}
													</AvatarFallback>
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
											<CardDescription className="text-lg font-semibold text-foreground mt-2">
												{post.title}
											</CardDescription>
										</CardHeader>
										<CardContent className="pt-2">
											<p className="whitespace-pre-line break-words line-clamp-3">
												{post.content}
											</p>

											{post.imageUrl && (
												<div className="mt-4 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 max-h-[200px]">
													<img
														src={post.imageUrl}
														alt="Post image"
														className="w-full h-auto object-cover"
                            />
                          </div>
                        )}
										</CardContent>
										<Separator />
										<CardFooter className="flex justify-between py-3">
											<Button
												variant="ghost"
												size="sm"
												className={cn("text-muted-foreground", {
													"text-red-500": hasUserLikedPost(post.likes),
												})}
												onClick={(e) => handleLikePost(post._id, e)}
											>
												{hasUserLikedPost(post.likes) ? (
													<Heart className="h-4 w-4 mr-1 fill-red-500 text-red-500" />
												) : (
													<Heart className="h-4 w-4 mr-1" />
												)}
												{post.likeCount > 0 && <span className="mr-1">{post.likeCount}</span>}
												Like
                            </Button>
											<Button
												variant="ghost"
												size="sm"
												className="text-muted-foreground"
												asChild
											>
												<Link href={`/posts/${post._id}#comments`}>
													<MessageSquare className="h-4 w-4 mr-1" />
													{post.commentCount > 0 && <span className="mr-1">{post.commentCount}</span>}
													Comment{post.commentCount !== 1 && 's'}
												</Link>
                            </Button>
											<Button
												variant="ghost"
												size="sm"
												className="text-muted-foreground"
												asChild
											>
												<Link href={`/posts/${post._id}`}>
													View
												</Link>
                            </Button>
										</CardFooter>
									</Card>
								))}
								
								{loading && page > 1 && (
									<Card className="animate-pulse my-4 min-h-[120px]">
										<CardContent className="p-4">
											<div className="space-y-2">
												<div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
												<div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
												<div className="h-4 w-2/3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    </div>
                  </CardContent>
                </Card>
								)}
								
								{page < totalPages && (
									<Button
										variant="outline"
										className="w-full"
										onClick={loadMorePosts}
										disabled={loading}
									>
										{loading && page > 1 ? 'Loading...' : 'Load More'}
										<ChevronDown className="ml-2 h-4 w-4" />
									</Button>
								)}
							</>
						) : (
							<Card>
								<CardContent className="flex flex-col items-center justify-center p-6 text-center">
									<h3 className="mb-2 text-lg font-medium">No posts found</h3>
									<p className="text-sm text-muted-foreground max-w-md">
										{activeTab === "all"
											? "There are no posts available in your feed. Create your first post to get started!"
											: `There are no ${activeTab} posts available.`}
									</p>
									<Button className="mt-4" asChild>
										<Link href="/posts/create">Create Post</Link>
									</Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
} 