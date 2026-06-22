# Phase 3: Video Watch Page & SFW/NSFW Content Filtering

## Overview
Build the video watch page with player, metadata, comments, and recommendations. Implement content filtering system with SFW/NSFW toggle in sidebar.

## Database Schema Changes
- Add `videoViews` table (track view history)
- Add `videoLikes` table (track likes)
- Add `videoComments` table (comments system)
- Add `contentRatings` table (SFW/NSFW ratings)
- Extend `userProfiles` with `contentPreference` field

## Backend APIs (tRPC Routers)

### videos.watch
- `getVideo(videoId)` - Get video details with view tracking
- `likeVideo(videoId)` - Toggle like
- `unlikeVideo(videoId)` - Remove like
- `getRelatedVideos(videoId, limit)` - Get recommendations
- `trackView(videoId)` - Record view
- `getComments(videoId, page)` - Paginated comments
- `postComment(videoId, content)` - Add comment
- `deleteComment(commentId)` - Remove comment
- `getContentRating(videoId)` - Get SFW/NSFW status
- `setContentRating(videoId, rating)` - Set rating

### content.filtering
- `getContentPreference(userId)` - Get user's SFW/NSFW preference
- `setContentPreference(userId, showNSFW)` - Update preference
- `getFilteredVideos(filters)` - Get videos based on content filter

## Frontend Components

### Pages
- `Watch.tsx` - Video watch page with player, metadata, comments
- `Discover.tsx` - Browse with content filtering

### Components
- `VideoPlayer.tsx` - Video player wrapper
- `VideoMetadata.tsx` - Title, description, creator info
- `CommentSection.tsx` - Comments with nested replies
- `RelatedVideos.tsx` - Recommendations grid
- `ContentFilterToggle.tsx` - SFW/NSFW toggle for sidebar
- `LikeButton.tsx` - Like/unlike functionality

## UI/UX Features
1. **Video Player** - Full-screen capable, progress bar, quality selector
2. **Metadata Display** - View count, likes, creator profile link
3. **Comments** - Threaded comments with edit/delete
4. **Related Videos** - Smart recommendations based on category/tags
5. **SFW/NSFW Toggle** - Sidebar button that filters all content
6. **Content Ratings** - Creators can mark videos as SFW/NSFW

## Implementation Steps
1. Create database schema updates (no JSON defaults)
2. Build tRPC routers for watch and filtering
3. Create Watch page component
4. Build video player and metadata display
5. Implement comments system
6. Add SFW/NSFW toggle to sidebar
7. Create filtering logic
8. Write vitest tests
9. Test end-to-end flow

## Testing
- Unit tests for filtering logic
- Integration tests for watch page API
- E2E tests for SFW/NSFW toggle behavior
