"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Filter, Image, Link2, Plus, Search, Smile, Heart, MessageSquare, Share2, ChevronDown, Clock, Download, File, ThumbsUp, RefreshCw } from "lucide-react"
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
}

export default function FeedPage() {
	const [posts, setPosts] = useState<Post[]>([])
	const [loading, setLoading] = useState(true)
  	const [activeTab, setActiveTab] = useState("all")
	const [sortBy, setSortBy] = useState("newest")
	const [page, setPage] = useState(1)
	const [totalPages, setTotalPages] = useState(1)
	const [refreshing, setRefreshing] = useState(false)
	const { data: session } = useSession()
	const { toast } = useToast()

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
			params.append("limit", "5")
			
			// Fetch posts from API
			const response = await axios.get(`/api/posts?${params.toString()}`)
			
			// Update state with fetched posts
			if (resetPage || currentPage === 1) {
				setPosts(response.data.posts)
			} else {
				setPosts((prev) => [...prev, ...response.data.posts])
			}
			
			// Set pagination data
			setTotalPages(response.data.pagination.pages)
			
			// Sort posts based on the selected sort option
			sortPosts(response.data.posts, sortBy)
			
			// Log to console for MongoDB tracking
			console.log(`Fetched ${response.data.posts.length} posts on page ${currentPage}`)
		} catch (error) {
			console.error("Error fetching posts:", error)
			toast({
				title: "Error",
				description: "Failed to load posts. Please try again.",
				variant: "destructive",
			})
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
			default:
				// Default to newest first
				sortedPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
		}
		
		setPosts(sortedPosts)
	}

	// Function to get user's initials
	const getInitials = (name: string) => {
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase()
	}

	// Function to format date
	const formatDate = (dateString: string) => {
		return format(new Date(dateString), "MMMM d, yyyy • h:mm a")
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
				<div className="container mx-auto max-w-3xl">
					<div className="mb-4 md:mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
						<h1 className="text-2xl font-bold">Your Feed</h1>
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
						</div>
					</div>
					<div className="mb-4"></div>
					<div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
						<div className="flex items-center gap-4">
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
									<TabsTrigger value="private" className="flex-1">
										Private
									</TabsTrigger>
								</TabsList>
							</Tabs>
							<Button asChild>
								<Link href="/posts/create">
									<Plus className="h-4 w-4 mr-2" />
									Create Post
								</Link>
							</Button>
						</div>

						<div className="w-full sm:w-[180px]">
							<Select
								value={sortBy}
								onValueChange={setSortBy}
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
								</SelectContent>
							</Select>
            </div>
          </div>

					<div className="space-y-4">
						{loading && page === 1 ? (
							// Loading state
							Array.from({ length: 3 }).map((_, index) => (
								<Card key={index} className="animate-pulse">
									<CardHeader className="pb-2">
										<div className="flex items-center space-x-4">
											<div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700"></div>
											<div className="space-y-2">
												<div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
												<div className="h-3 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
											</div>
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
						) : posts.length > 0 ? (
							<>
								{posts.map((post) => (
									<Card key={post._id} className="overflow-hidden">
										<CardHeader className="pb-2">
											<div className="flex items-center space-x-4">
												<Avatar>
													<AvatarImage src={post.user.image || undefined} />
													<AvatarFallback>
														{getInitials(post.user.name)}
													</AvatarFallback>
												</Avatar>
												<div>
													<div className="font-medium">{post.user.name}</div>
													<div className="text-xs text-muted-foreground flex items-center">
														<Clock className="h-3 w-3 mr-1" />
														{getRelativeTime(post.createdAt)}
													</div>
                      </div>
												<Badge variant="outline" className="ml-auto">
													{post.visibility}
												</Badge>
                        </div>
											<CardDescription className="text-lg font-semibold text-foreground mt-2">
												{post.title}
											</CardDescription>
										</CardHeader>
										<CardContent className="pt-2">
											<p className="whitespace-pre-line break-words">
												{post.content}
											</p>

											{post.imageUrl && (
												<div className="mt-4 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
													<img
														src={post.imageUrl}
														alt="Post image"
														className="w-full h-auto"
                            />
                          </div>
                        )}

											{post.attachmentUrl && (
												<div className="mt-4">
													<a
														href={post.attachmentUrl}
														target="_blank"
														rel="noopener noreferrer"
														className="flex items-center p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors"
													>
														<File className="h-5 w-5 mr-2 text-blue-500" />
														<div className="text-sm font-medium flex-1">
															Attachment
														</div>
														<Download className="h-4 w-4 text-muted-foreground" />
													</a>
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
									<Card className="animate-pulse my-4">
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
									<div className="mb-4 p-3 bg-slate-100 dark:bg-slate-800 rounded-full">
										<File className="h-8 w-8 text-slate-500" />
									</div>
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

