import { useState, useCallback } from "react";
import axios from "axios";

type TrackingAction =
  | "view"
  | "search"
  | "sort"
  | "filter"
  | "refresh"
  | "like"
  | "unlike"
  | "comment"
  | "delete_comment"
  | "view_comments";

interface TrackingDetails {
  query?: string;
  sortBy?: string;
  filter?: string;
  section?: string;
  view?: string;
  postOwner?: string;
  currentLikeCount?: number;
  commentId?: string;
  commentContent?: string;
  commentCount?: number;
  commentOwner?: string;
  [key: string]: any;
}

export default function usePostTracking() {
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trackPostAction = useCallback(
    async (
      action: TrackingAction,
      postId?: string,
      details?: TrackingDetails
    ) => {
      setIsTracking(true);
      setError(null);

      try {
        const response = await axios.post("/api/posts/track", {
          action,
          postId,
          details,
        });

        console.log(`Tracked post action: ${action}`, response.data);
        return response.data;
      } catch (err) {
        console.error("Error tracking post action:", err);
        setError("Failed to track post action");
        return null;
      } finally {
        setIsTracking(false);
      }
    },
    []
  );

  return {
    trackPostAction,
    isTracking,
    error,

    // Convenience methods for common tracking actions
    trackView: useCallback(
      (postId: string) => trackPostAction("view", postId),
      [trackPostAction]
    ),
    trackSearch: useCallback(
      (query: string) => trackPostAction("search", undefined, { query }),
      [trackPostAction]
    ),
    trackSort: useCallback(
      (sortBy: string) => trackPostAction("sort", undefined, { sortBy }),
      [trackPostAction]
    ),
    trackFilter: useCallback(
      (filter: string) => trackPostAction("filter", undefined, { filter }),
      [trackPostAction]
    ),
    trackRefresh: useCallback(
      () => trackPostAction("refresh"),
      [trackPostAction]
    ),
  };
}
