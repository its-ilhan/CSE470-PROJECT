# Post Creation Feature

This document explains how to use the post creation feature in VentureConnect.

## Overview

The post creation feature allows users to create and publish posts with images and file attachments. All created posts are stored in MongoDB and can be viewed, edited, and deleted by their authors.

## Features

- Create text posts with titles and content
- Add image attachments to posts
- Add file attachments (PDF, DOC, DOCX, XLS, XLSX, TXT) to posts
- Set post visibility (public, connections only, private)
- View, edit and delete your own posts
- Like and unlike posts from other users
- Comment on posts and manage your comments
- Track post likes, comments and views for engagement metrics
- View posts from other users in the feed
- Posts popup window for quick access to recent posts
- Real-time sorting by newest or oldest
- Pagination for loading more posts
- MongoDB Compass tracking for database monitoring

## How to Use

### Creating a Post

1. Navigate to the Feed page by clicking "Feed" in the navigation menu
2. Click on the "Create Post" button at the top of the page
3. Fill in the post details:
   - Add a title for your post
   - Write your post content
   - Optionally add an image by clicking the image icon
   - Optionally add a file attachment by clicking the paperclip icon
   - Select the post visibility (public, connections only, or private)
4. Click "Publish" to publish your post

### Viewing Posts

1. Navigate to the Feed page to see posts from all users
2. Click on a post to view it in detail
3. Use the tabs at the top of the feed to filter posts by visibility
4. Use the sort dropdown to order posts by newest or oldest
5. Click "Load More" to see additional posts

### Using the Posts Popup

1. Click on the "Your Posts" button in the navigation bar
2. View your recent posts in a popup window
3. Click "View" to see full post details
4. Click "Create Post" to create a new post
5. Click the refresh button to update the posts list
6. Click "View All Posts" to go to the feed page

### Editing or Deleting Your Posts

1. Navigate to a post you've created
2. Click on the post to view it in detail
3. Use the "Edit" button to modify the post
4. Use the "Delete" button to remove the post

## Post Engagement

### Liking Posts

1. Click the heart icon on any post to like it
2. Click again to unlike the post
3. The like count updates in real-time
4. You can see which posts you've liked by the filled red heart icon
5. All like activities are tracked in MongoDB Compass

### Commenting on Posts

1. Click on a post to view its detail page
2. Scroll down to the comments section
3. Type your comment in the text area and click "Comment"
4. Your comment will appear at the top of the comments list
5. You can delete your own comments by clicking the menu icon
6. Post owners can delete any comments on their posts
7. Comments are paginated - click "Load more comments" to see older comments
8. All comment activities are tracked in MongoDB Compass

### Post Analytics

Posts automatically track:
1. View count - incremented each time a post is viewed
2. Like count - incremented/decremented when users like/unlike
3. Comment count - updated when comments are added or deleted
4. User engagement - who has liked and commented on each post

## Technical Implementation

The post creation feature uses:

- Next.js 15 for the frontend
- MongoDB for storing post data
- Server-side file storage for images and attachments
- Real-time sorting and filtering
- Pagination for performance optimization

## MongoDB Compass Tracking

Posts are automatically tracked in MongoDB Compass when:

1. A new post is published
2. A post is edited
3. A post is deleted
4. Posts are fetched from the database

To monitor posts in MongoDB Compass:

1. Open MongoDB Compass and connect to your database
2. Navigate to the database (default: "ventureconnect")
3. Look for the "posts" collection
4. Monitor the collection for real-time updates
5. Use the console logs to track database operations:
   - Post creation: "Created new post with ID: [id] by user: [userId]"
   - Post retrieval: "Retrieved post with ID: [id]"
   - Post update: "Updated post with ID: [id] by user: [userId]"
   - Post deletion: "Deleted post with ID: [id] by user: [userId]"
   - Posts fetching: "Fetched [count] posts from MongoDB. Total: [total]"

## Database Updates

Posts are automatically updated in MongoDB when:

1. A new post is published
2. A post is edited
3. A post is deleted

All database operations are handled through the API routes:

- `/api/posts` - For creating and listing posts
- `/api/posts/[id]` - For reading, updating, and deleting individual posts
- `/api/upload` - For uploading images and file attachments

## Data Structure

Each post in the database contains:

- `title` - The post title
- `content` - The post content
- `user` - Reference to the user who created the post
- `visibility` - The post visibility setting (public, connections, private)
- `imageUrl` - Optional URL to an attached image
- `attachmentUrl` - Optional URL to an attached file
- `createdAt` - Timestamp when the post was created
- `updatedAt` - Timestamp when the post was last updated
- `viewCount` - Number of times the post has been viewed
- `likes` - Array of user IDs who have liked the post
- `likeCount` - Total number of likes on the post
- `commentCount` - Total number of comments on the post

Comments in the database contain:

- `content` - The comment text
- `post` - Reference to the post being commented on
- `user` - Reference to the user who wrote the comment
- `createdAt` - Timestamp when the comment was created
- `updatedAt` - Timestamp when the comment was last updated

## Tracked Actions

The following actions are tracked and logged in MongoDB Compass:

- Post creation
- Post viewing
- Post editing
- Post deletion
- Post liking/unliking
- Comment creation
- Comment deletion
- Comment viewing
- Post searching
- Post filtering
- Post sorting
- Feed refreshing 