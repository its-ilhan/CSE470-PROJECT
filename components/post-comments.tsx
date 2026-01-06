'use client';

import { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { format } from 'date-fns';
import { MoreVertical, Send, Trash2, RefreshCw, Heart, Reply } from 'lucide-react';
import usePostComments from '@/hooks/usePostComments';
import useCommentReplies from '@/hooks/useCommentReplies';
import { useSession } from 'next-auth/react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface PostCommentsProps {
  postId: string;
  postAuthorId?: string;
}

export default function PostComments({ postId, postAuthorId }: PostCommentsProps) {
  const [newComment, setNewComment] = useState('');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [showReplies, setShowReplies] = useState<{ [key: string]: boolean }>({});
  const commentToDeleteRef = useRef<string>('');
  const { data: session } = useSession();
  
  const {
    comments,
    pagination,
    loading,
    submitting,
    error,
    addComment,
    deleteComment,
    toggleLike,
    loadMore,
    hasMore
  } = usePostComments(postId);

  // Handle comment submission
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      const result = await addComment(newComment.trim());
      if (result) {
        setNewComment('');
      }
    }
  };

  // Confirm comment deletion
  const confirmDeleteComment = (commentId: string) => {
    commentToDeleteRef.current = commentId;
    setShowDeleteAlert(true);
  };

  // Handle comment deletion
  const handleDeleteComment = async () => {
    if (commentToDeleteRef.current) {
      setIsDeleting(commentToDeleteRef.current);
      const success = await deleteComment(commentToDeleteRef.current);
      setIsDeleting(null);
      setShowDeleteAlert(false);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy • h:mm a');
  };

  // Get user initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  // Check if user can delete a comment
  const canDeleteComment = (commentUserId: string) => {
    if (!session?.user?.id) return false;
    // User can delete their own comments or comments on their posts
    return commentUserId === session.user.id || postAuthorId === session.user.id;
  };

  // Check if user has liked a comment
  const hasLikedComment = (commentLikes: string[] | undefined) => {
    if (!session?.user?.id || !commentLikes) return false;
    return commentLikes.includes(session.user.id);
  };

  // Toggle replies visibility
  const toggleReplies = (commentId: string) => {
    setShowReplies(prev => ({ ...prev, [commentId]: !prev[commentId] }));
  };

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-4">Comments ({pagination.total})</h3>
      
      {/* Comment form */}
      <form onSubmit={handleSubmitComment} className="mb-6">
        <div className="flex gap-4">
          <Avatar className="h-8 w-8">
            <AvatarImage src={session?.user?.image || undefined} />
            <AvatarFallback>
              {session?.user?.name ? getInitials(session.user.name) : '?'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Textarea
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="resize-none h-20"
              disabled={submitting || !session?.user}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
            {!session?.user && (
              <p className="text-sm text-muted-foreground mt-1">
                You must be signed in to comment
              </p>
            )}
            <div className="flex justify-end mt-2">
              <Button 
                type="submit" 
                size="sm" 
                disabled={!newComment.trim() || submitting || !session?.user}
              >
                {submitting ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                Comment
              </Button>
            </div>
          </div>
        </div>
      </form>
      
      {/* Comments list */}
      {loading ? (
        <div className="flex justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : comments.length > 0 ? (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment._id} className="flex gap-4 group">
              <Avatar className="h-8 w-8">
                <AvatarImage src={comment.user.image || undefined} />
                <AvatarFallback>
                  {getInitials(comment.user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium">{comment.user.name}</span>
                    {canDeleteComment(comment.user._id) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 opacity-0 group-hover:opacity-100"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            className="text-red-500 cursor-pointer"
                            onClick={() => confirmDeleteComment(comment._id)}
                            disabled={isDeleting === comment._id}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {isDeleting === comment._id ? 'Deleting...' : 'Delete'}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                  <p className="text-sm whitespace-pre-line">{comment.content}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-8 px-2 hover:bg-slate-200 dark:hover:bg-slate-700 ${
                        hasLikedComment(comment.likes) ? 'text-red-500' : ''
                      }`}
                      onClick={() => toggleLike(comment._id)}
                      disabled={!session?.user}
                    >
                      <Heart className={`h-4 w-4 mr-1 ${
                        hasLikedComment(comment.likes) ? 'fill-current' : ''
                      }`} />
                      {comment.likeCount > 0 && (
                        <span className="text-sm">{comment.likeCount}</span>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 hover:bg-slate-200 dark:hover:bg-slate-700"
                      onClick={() => toggleReplies(comment._id)}
                    >
                      <Reply className="h-4 w-4 mr-1" />
                      <span className="text-sm">Reply</span>
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {formatDate(comment.createdAt)}
                </div>

                {/* Replies section */}
                {showReplies[comment._id] && (
                  <div className="mt-4 ml-8">
                    <CommentReplies 
                      postId={postId} 
                      commentId={comment._id} 
                      postAuthorId={postAuthorId}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {hasMore && (
            <div className="flex justify-center pt-4">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Load more comments'
                )}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          <p>No comments yet. Be the first to comment!</p>
        </div>
      )}
      
      {/* Delete confirmation dialog */}
      <AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this comment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteComment}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// CommentReplies component
function CommentReplies({ postId, commentId, postAuthorId }: { postId: string; commentId: string; postAuthorId?: string }) {
  const [newReply, setNewReply] = useState('');
  const {
    replies,
    pagination,
    loading,
    submitting,
    error,
    addReply,
    deleteReply,
    toggleLike,
    loadMore,
    hasMore
  } = useCommentReplies(postId, commentId);

  const { data: session } = useSession();
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const replyToDeleteRef = useRef<string>('');

  // Handle reply submission
  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newReply.trim()) {
      const result = await addReply(newReply.trim());
      if (result) {
        setNewReply('');
      }
    }
  };

  // Confirm reply deletion
  const confirmDeleteReply = (replyId: string) => {
    replyToDeleteRef.current = replyId;
    setShowDeleteAlert(true);
  };

  // Handle reply deletion
  const handleDeleteReply = async () => {
    if (replyToDeleteRef.current) {
      setIsDeleting(replyToDeleteRef.current);
      const success = await deleteReply(replyToDeleteRef.current);
      setIsDeleting(null);
      setShowDeleteAlert(false);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy • h:mm a');
  };

  // Get user initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  // Check if user can delete a reply
  const canDeleteReply = (replyUserId: string) => {
    if (!session?.user?.id) return false;
    return replyUserId === session.user.id || postAuthorId === session.user.id;
  };

  // Check if user has liked a reply
  const hasLikedReply = (replyLikes: string[] | undefined) => {
    if (!session?.user?.id || !replyLikes) return false;
    return replyLikes.includes(session.user.id);
  };

  return (
    <div className="space-y-4">
      {/* Reply form */}
      <form onSubmit={handleSubmitReply} className="mb-4">
        <div className="flex gap-4">
          <Avatar className="h-8 w-8">
            <AvatarImage src={session?.user?.image || undefined} />
            <AvatarFallback>
              {session?.user?.name ? getInitials(session.user.name) : '?'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Textarea
              placeholder="Write a reply..."
              value={newReply}
              onChange={(e) => setNewReply(e.target.value)}
              className="resize-none h-20"
              disabled={submitting || !session?.user}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
            {!session?.user && (
              <p className="text-sm text-muted-foreground mt-1">
                You must be signed in to reply
              </p>
            )}
            <div className="flex justify-end mt-2">
              <Button 
                type="submit" 
                size="sm" 
                disabled={!newReply.trim() || submitting || !session?.user}
              >
                {submitting ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                Reply
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Replies list */}
      {loading ? (
        <div className="flex justify-center py-4">
          <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : replies.length > 0 ? (
        <>
          {replies.map((reply) => (
            <div key={reply._id} className="flex gap-4 group">
              <Avatar className="h-8 w-8">
                <AvatarImage src={reply.user.image || undefined} />
                <AvatarFallback>
                  {getInitials(reply.user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium">{reply.user.name}</span>
                    {canDeleteReply(reply.user._id) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 opacity-0 group-hover:opacity-100"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            className="text-red-500 cursor-pointer"
                            onClick={() => confirmDeleteReply(reply._id)}
                            disabled={isDeleting === reply._id}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {isDeleting === reply._id ? 'Deleting...' : 'Delete'}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                  <p className="text-sm whitespace-pre-line">{reply.content}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-8 px-2 hover:bg-slate-200 dark:hover:bg-slate-700 ${
                        hasLikedReply(reply.likes) ? 'text-red-500' : ''
                      }`}
                      onClick={() => toggleLike(reply._id)}
                      disabled={!session?.user}
                    >
                      <Heart className={`h-4 w-4 mr-1 ${
                        hasLikedReply(reply.likes) ? 'fill-current' : ''
                      }`} />
                      {reply.likeCount > 0 && (
                        <span className="text-sm">{reply.likeCount}</span>
                      )}
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {formatDate(reply.createdAt)}
                </div>
              </div>
            </div>
          ))}
          
          {hasMore && (
            <div className="flex justify-center pt-4">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Load more replies'
                )}
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-4 text-muted-foreground">
          <p>No replies yet.</p>
        </div>
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this reply.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteReply}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
} 