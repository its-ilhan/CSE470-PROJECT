"use client"

import { useState, useEffect, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Clock, Download, Edit, File, MessageSquare, Share2, ThumbsUp, Trash2, Heart } from "lucide-react"
import MainNavbar from "@/components/main-navbar"
import Link from "next/link"
import axios from "axios"
import { format } from "date-fns"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"
import useLikePost from "@/hooks/useLikePost"
import { cn } from "@/lib/utils"
import PostComments from "@/components/post-comments"
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog"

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
	likeCount: number
	likes: string[]
	viewCount: number
	commentCount: number
}

export default function PostPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = use(params)
	const [post, setPost] = useState<Post | null>(null)
	const [loading, setLoading] = useState(true)
	const [deleting, setDeleting] = useState(false)
	const [isEditing, setIsEditing] = useState(false)
	const [editedContent, setEditedContent] = useState<string | null>(null)
	const [editedTitle, setEditedTitle] = useState<string | null>(null)
	const [showDeleteAlert, setShowDeleteAlert] = useState(false)
	const { data: session } = useSession()
	const router = useRouter()
	const { toast } = useToast()
	const { isLiked, likeCount, isLoading, toggleLike } = useLikePost(id)

	useEffect(() => {
		// Fetch post data
		const fetchPost = async () => {
			try {
				setLoading(true)
				const response = await axios.get(`/api/posts/${id}`)
				setPost(response.data)
			} catch (error) {
				console.error("Error fetching post:", error)
				toast({
					title: "Error",
					description: "Failed to fetch post. It may have been deleted or you don't have permission to view it.",
					variant: "destructive",
				})
			} finally {
				setLoading(false)
			}
		}

		if (id) {
			fetchPost()
		}
	}, [id, toast])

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

	// Check if current user is the post author
	const isAuthor = session?.user?.id === post?.user._id

	// Handle post deletion
	const handleDelete = async () => {
		try {
			setDeleting(true)
			await axios.delete(`/api/posts/${id}`)
			toast({
				title: "Post deleted",
				description: "Your post has been deleted successfully.",
			})
			router.push("/feed")
		} catch (error) {
			console.error("Error deleting post:", error)
			toast({
				title: "Error",
				description: "Failed to delete post.",
				variant: "destructive",
			})
		} finally {
			setDeleting(false)
		}
	}

	// Handle save edited post
	const handleSaveEdit = async () => {
		if (!editedTitle || editedTitle.trim() === "" || !editedContent || editedContent.trim() === "") {
			toast({
				title: "Error",
				description: "Post title and content cannot be empty.",
				variant: "destructive",
			})
			return
		}

		try {
			await axios.put(`/api/posts/${id}`, { title: editedTitle, content: editedContent })
			setPost((prev) => (prev ? { ...prev, title: editedTitle, content: editedContent } : null))
			toast({
				title: "Post updated",
				description: "Your post has been updated successfully.",
			})
			setIsEditing(false)
		} catch (error) {
			console.error("Error updating post:", error)
			toast({
				title: "Error",
				description: "Failed to update post.",
				variant: "destructive",
			})
		}
	}

	return (
		<div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
			<MainNavbar />

			<main className="flex-1 pt-16 p-4 md:p-6">
				<div className="container mx-auto max-w-3xl">
					<Button
						variant="ghost"
						size="sm"
						className="mb-6"
						asChild
					>
						<Link href="/feed">
							<ArrowLeft className="h-4 w-4 mr-1" />
							Back to Feed
						</Link>
					</Button>

					{loading ? (
						<Card className="animate-pulse">
							<CardHeader className="pb-2">
								<div className="flex items-center space-x-4">
									<Skeleton className="h-10 w-10 rounded-full" />
									<div className="space-y-2">
										<Skeleton className="h-4 w-24" />
										<Skeleton className="h-3 w-32" />
									</div>
									<Skeleton className="h-6 w-16 ml-auto" />
								</div>
								<Skeleton className="h-8 w-full mt-2" />
							</CardHeader>
							<CardContent className="pt-2 pb-2">
								<div className="space-y-2">
									<Skeleton className="h-4 w-full" />
									<Skeleton className="h-4 w-full" />
									<Skeleton className="h-4 w-3/4" />
									<Skeleton className="h-[200px] w-full mt-4" />
								</div>
							</CardContent>
						</Card>
					) : post ? (
						<Card className="overflow-hidden">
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
											{formatDate(post.createdAt)}
										</div>
									</div>
									<Badge variant="outline" className="ml-auto">
										{post.visibility}
									</Badge>
								</div>
								{!isEditing && (
									<CardDescription className="text-xl font-bold text-foreground mt-2">
										{post.title}
									</CardDescription>
								)}
							</CardHeader>
							<CardContent className="pt-2">
								{isEditing ? (
									<div className="space-y-4">
										<input
											type="text"
											className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
											value={editedTitle || ""}
											onChange={(e) => setEditedTitle(e.target.value)}
											placeholder="Edit title"
										/>
										<textarea
											className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
											value={editedContent || ""}
											onChange={(e) => setEditedContent(e.target.value)}
											rows={6}
											placeholder="Edit content"
										/>
										<div className="flex justify-end gap-2">
											<Button
												variant="outline"
												size="sm"
												onClick={() => {
													setIsEditing(false)
													setEditedTitle(null)
													setEditedContent(null)
												}}
											>
												Cancel
											</Button>
											<Button
												variant="outline"
												size="sm"
												onClick={handleSaveEdit}
											>
												Save
											</Button>
										</div>
									</div>
								) : (
									<p className="whitespace-pre-line break-words text-base">
										{post.content}
									</p>
								)}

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
								<div className="flex gap-2">
									<Button
										variant="ghost"
										size="sm"
										className={cn("text-muted-foreground", {
											"text-red-500": isLiked,
										})}
										onClick={toggleLike}
										disabled={isLoading}
									>
										{isLiked ? (
											<Heart className="h-4 w-4 mr-1 fill-red-500 text-red-500" />
										) : (
											<Heart className="h-4 w-4 mr-1" />
										)}
										{likeCount} {likeCount === 1 ? "Like" : "Likes"}
									</Button>
									<Button
										variant="ghost"
										size="sm"
										className="text-muted-foreground"
										onClick={() => {
											const commentsSection = document.getElementById('comments');
											commentsSection?.scrollIntoView({ behavior: 'smooth' });
										}}
									>
										<MessageSquare className="h-4 w-4 mr-1" />
										{post.commentCount || 0} {post.commentCount === 1 ? "Comment" : "Comments"}
									</Button>
									<Button
										variant="ghost"
										size="sm"
										className="text-muted-foreground"
									>
										<Share2 className="h-4 w-4 mr-1" />
										Share
									</Button>
								</div>

								{isAuthor && (
									<div className="flex gap-2">
										{!isEditing && (
											<Button
												variant="outline"
												size="sm"
												onClick={() => {
													setIsEditing(true)
													setEditedTitle(post.title)
													setEditedContent(post.content)
												}}
											>
												<Edit className="h-4 w-4 mr-1" />
												Edit
											</Button>
										)}
										<Button
											variant="destructive"
											size="sm"
											onClick={() => setShowDeleteAlert(true)}
											disabled={deleting}
										>
											{deleting ? (
												<>Deleting...</>
											) : (
												<>
													<Trash2 className="h-4 w-4 mr-1" />
													Delete
												</>
											)}
										</Button>
									</div>
								)}
							</CardFooter>

							{/* Add Comments Section */}
							<Separator />
							<CardContent className="pt-6" id="comments">
								<PostComments postId={post._id} postAuthorId={post.user._id} />
							</CardContent>
						</Card>
					) : (
						<Card>
							<CardContent className="flex flex-col items-center justify-center p-8 text-center">
								<h3 className="mb-2 text-lg font-medium">Post not found</h3>
								<p className="text-sm text-muted-foreground max-w-md mb-4">
									The post you're looking for doesn't exist or has been deleted.
								</p>
								<Button asChild>
									<Link href="/feed">Go back to feed</Link>
								</Button>
							</CardContent>
						</Card>
					)}
				</div>
			</main>

			{/* Delete confirmation dialog */}
			<AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This will permanently delete this post and all its comments. This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction onClick={handleDelete}>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	)
}

