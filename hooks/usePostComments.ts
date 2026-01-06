import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useSession } from 'next-auth/react';

interface Comment {
  _id: string;
  content: string;
  post: string;
  user: {
    _id: string;
    name: string;
    email: string;
    image: string;
  };
  createdAt: string;
  updatedAt: string;
  likes: string[];
  likeCount: number;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export default function usePostComments(postId: string) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 10,
    pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data: session } = useSession();

  const fetchComments = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/posts/${postId}/comments?page=${page}&limit=${pagination.limit}`);
      if (page === 1) {
        setComments(response.data.comments);
      } else {
        setComments(prev => [...prev, ...response.data.comments]);
      }
      setPagination(response.data.pagination);
      setError(null);
    } catch (err) {
      setError('Failed to fetch comments');
      console.error('Error fetching comments:', err);
    } finally {
      setLoading(false);
    }
  }, [postId, pagination.limit]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const addComment = async (content: string) => {
    try {
      setSubmitting(true);
      const response = await axios.post(`/api/posts/${postId}/comments`, { content });
      setComments(prev => [response.data, ...prev]);
      setPagination(prev => ({ ...prev, total: prev.total + 1 }));
      setError(null);
      return true;
    } catch (err) {
      setError('Failed to add comment');
      console.error('Error adding comment:', err);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteComment = async (commentId: string) => {
    try {
      await axios.delete(`/api/posts/${postId}/comments/${commentId}`);
      setComments(prev => prev.filter(comment => comment._id !== commentId));
      setPagination(prev => ({ ...prev, total: prev.total - 1 }));
      setError(null);
      return true;
    } catch (err) {
      setError('Failed to delete comment');
      console.error('Error deleting comment:', err);
      return false;
    }
  };

  const toggleLike = async (commentId: string) => {
    if (!session?.user) return false;
    
    try {
      // Optimistically update the UI
      setComments(prev => 
        prev.map(comment => {
          if (comment._id === commentId) {
            const hasLiked = comment.likes?.includes(session.user.id);
            const newLikes = hasLiked 
              ? comment.likes?.filter(id => id !== session.user.id) || []
              : [...(comment.likes || []), session.user.id];
            
            return {
              ...comment,
              likes: newLikes,
              likeCount: hasLiked ? comment.likeCount - 1 : comment.likeCount + 1
            };
          }
          return comment;
        })
      );

      // Make the API call
      const response = await axios.post(`/api/posts/${postId}/comments/${commentId}/like`);
      
      // Update with server response
      setComments(prev => 
        prev.map(comment => 
          comment._id === commentId 
            ? {
                ...comment,
                likes: response.data.likes || [],
                likeCount: response.data.likeCount || 0
              }
            : comment
        )
      );
      
      return true;
    } catch (err) {
      // Revert optimistic update on error
      setComments(prev => 
        prev.map(comment => {
          if (comment._id === commentId) {
            const hasLiked = comment.likes?.includes(session.user.id);
            const newLikes = hasLiked 
              ? [...(comment.likes || []), session.user.id]
              : comment.likes?.filter(id => id !== session.user.id) || [];
            
            return {
              ...comment,
              likes: newLikes,
              likeCount: hasLiked ? comment.likeCount + 1 : comment.likeCount - 1
            };
          }
          return comment;
        })
      );

      console.error('Error toggling like:', err);
      setError('Failed to like/unlike comment. Please try again.');
      return false;
    }
  };

  const loadMore = () => {
    if (pagination.page < pagination.pages) {
      fetchComments(pagination.page + 1);
    }
  };

  const hasMore = pagination.page < pagination.pages;

  return {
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
  };
} 