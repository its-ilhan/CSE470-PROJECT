import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSession } from 'next-auth/react';

export default function useLikePost(postId: string) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data: session } = useSession();

  // Check if the post is already liked when the component mounts
  useEffect(() => {
    const checkLikeStatus = async () => {
      if (!session?.user || !postId) return;
      
      try {
        const response = await axios.get(`/api/posts/${postId}/like`);
        setIsLiked(response.data.liked);
        setLikeCount(response.data.likeCount);
      } catch (err) {
        console.error('Error checking like status:', err);
        // Silent fail - don't show error to user for like status check
      }
    };

    checkLikeStatus();
  }, [postId, session?.user]);

  // Toggle like function
  const toggleLike = async () => {
    if (!session?.user) {
      setError('You must be logged in to like posts');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // First, toggle the like status through the dedicated endpoint
      const response = await axios.post(`/api/posts/${postId}/like`);
      
      setIsLiked(response.data.liked);
      setLikeCount(response.data.likeCount);
      
      // Enhanced tracking for MongoDB Compass analytics
      await axios.post('/api/posts/track', {
        action: response.data.liked ? 'like' : 'unlike',
        postId,
        details: {
          userId: session.user.id,
          userEmail: session.user.email,
          timestamp: new Date().toISOString(),
          currentLikeCount: response.data.likeCount,
          postOwner: response.data.post.user._id
        }
      });
      
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to like post';
      setError(errorMessage);
      console.error('Error liking post:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLiked,
    likeCount,
    isLoading,
    error,
    toggleLike
  };
} 