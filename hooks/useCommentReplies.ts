import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useSession } from 'next-auth/react';

interface Reply {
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
  parentComment: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export default function useCommentReplies(postId: string, commentId: string) {
  const [replies, setReplies] = useState<Reply[]>([]);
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

  const fetchReplies = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(
        `/api/posts/${postId}/comments/${commentId}/replies?page=${page}&limit=${pagination.limit}`
      );
      if (page === 1) {
        setReplies(response.data.replies);
      } else {
        setReplies(prev => [...prev, ...response.data.replies]);
      }
      setPagination(response.data.pagination);
      setError(null);
    } catch (err) {
      setError('Failed to fetch replies');
      console.error('Error fetching replies:', err);
    } finally {
      setLoading(false);
    }
  }, [postId, commentId, pagination.limit]);

  useEffect(() => {
    fetchReplies();
  }, [fetchReplies]);

  const addReply = async (content: string) => {
    try {
      setSubmitting(true);
      const response = await axios.post(
        `/api/posts/${postId}/comments/${commentId}/replies`,
        { content }
      );
      setReplies(prev => [...prev, response.data]);
      setPagination(prev => ({ ...prev, total: prev.total + 1 }));
      setError(null);
      return true;
    } catch (err) {
      setError('Failed to add reply');
      console.error('Error adding reply:', err);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteReply = async (replyId: string) => {
    try {
      await axios.delete(`/api/posts/${postId}/comments/${replyId}`);
      setReplies(prev => prev.filter(reply => reply._id !== replyId));
      setPagination(prev => ({ ...prev, total: prev.total - 1 }));
      setError(null);
      return true;
    } catch (err) {
      setError('Failed to delete reply');
      console.error('Error deleting reply:', err);
      return false;
    }
  };

  const toggleLike = async (replyId: string) => {
    if (!session?.user) return false;
    
    try {
      // Optimistically update the UI
      setReplies(prev => 
        prev.map(reply => {
          if (reply._id === replyId) {
            const hasLiked = reply.likes?.includes(session.user.id);
            const newLikes = hasLiked 
              ? reply.likes?.filter(id => id !== session.user.id) || []
              : [...(reply.likes || []), session.user.id];
            
            return {
              ...reply,
              likes: newLikes,
              likeCount: hasLiked ? reply.likeCount - 1 : reply.likeCount + 1
            };
          }
          return reply;
        })
      );

      // Make the API call
      const response = await axios.post(`/api/posts/${postId}/comments/${replyId}/like`);
      
      // Update with server response
      setReplies(prev => 
        prev.map(reply => 
          reply._id === replyId 
            ? {
                ...reply,
                likes: response.data.likes || [],
                likeCount: response.data.likeCount || 0
              }
            : reply
        )
      );
      
      return true;
    } catch (err) {
      // Revert optimistic update on error
      setReplies(prev => 
        prev.map(reply => {
          if (reply._id === replyId) {
            const hasLiked = reply.likes?.includes(session.user.id);
            const newLikes = hasLiked 
              ? [...(reply.likes || []), session.user.id]
              : reply.likes?.filter(id => id !== session.user.id) || [];
            
            return {
              ...reply,
              likes: newLikes,
              likeCount: hasLiked ? reply.likeCount + 1 : reply.likeCount - 1
            };
          }
          return reply;
        })
      );

      console.error('Error toggling like:', err);
      setError('Failed to like/unlike reply. Please try again.');
      return false;
    }
  };

  const loadMore = () => {
    if (pagination.page < pagination.pages) {
      fetchReplies(pagination.page + 1);
    }
  };

  const hasMore = pagination.page < pagination.pages;

  return {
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
  };
} 