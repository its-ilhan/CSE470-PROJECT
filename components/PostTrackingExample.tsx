'use client';

import { useEffect, useState } from 'react';
import usePostTracking from '@/hooks/usePostTracking';

interface Post {
  id: string;
  title: string;
}

export default function PostTrackingExample() {
  const [posts, setPosts] = useState<Post[]>([
    { id: '1', title: 'First Post' },
    { id: '2', title: 'Second Post' },
    { id: '3', title: 'Third Post' },
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [filter, setFilter] = useState('all');
  
  // Use our tracking hook
  const { 
    trackView, 
    trackSearch, 
    trackSort, 
    trackFilter, 
    trackRefresh,
    isTracking,
    error
  } = usePostTracking();

  // Example: track search when query changes
  useEffect(() => {
    if (searchQuery) {
      trackSearch(searchQuery);
    }
  }, [searchQuery, trackSearch]);

  // Example: track sort when sort option changes
  const handleSortChange = (newSortBy: string) => {
    setSortBy(newSortBy);
    trackSort(newSortBy);
  };

  // Example: track filter when filter option changes
  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter);
    trackFilter(newFilter);
  };

  // Example: track post view when a post is clicked
  const handlePostClick = (postId: string) => {
    trackView(postId);
    console.log(`Viewing post: ${postId}`);
  };

  // Example: track refresh when posts are refreshed
  const handleRefresh = () => {
    trackRefresh();
    console.log('Refreshing posts');
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Posts with Tracking</h1>
      
      {error && <div className="text-red-500 mb-2">{error}</div>}
      
      <div className="mb-4 flex space-x-2">
        <input
          type="text"
          placeholder="Search posts..."
          className="border p-2 rounded"
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        
        <select 
          className="border p-2 rounded"
          value={sortBy}
          onChange={(e) => handleSortChange(e.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="popular">Most Popular</option>
        </select>
        
        <select 
          className="border p-2 rounded"
          value={filter}
          onChange={(e) => handleFilterChange(e.target.value)}
        >
          <option value="all">All Posts</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
        
        <button 
          className="bg-blue-500 text-white p-2 rounded"
          onClick={handleRefresh}
          disabled={isTracking}
        >
          {isTracking ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      
      <div className="space-y-2">
        {posts.map(post => (
          <div 
            key={post.id}
            className="border p-3 rounded cursor-pointer hover:bg-gray-100"
            onClick={() => handlePostClick(post.id)}
          >
            <h2 className="font-medium">{post.title}</h2>
            <p className="text-sm text-gray-500">Click to view (tracked)</p>
          </div>
        ))}
      </div>
    </div>
  );
} 