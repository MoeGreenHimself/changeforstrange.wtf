export interface Video {
  id: string;
  title: string;
  author: string;
  views: string;
  time: string;
  thumbnail: string;
  duration: string;
  description: string;
}

export const FEATURED_VIDEO: Video = {
  id: "f1",
  title: "Change for Strange: Exclusive Premiere",
  author: "Jack D. Stranger Presents",
  views: "1.2M views",
  time: "2 days ago",
  thumbnail: "/images/featured-thumb.jpg",
  duration: "45:20",
  description: "Welcome to Change for Strange, where creators bring their unique content to life. Explore exclusive performances, interactive experiences, and unforgettable moments from verified creators."
};

export const RECOMMENDED_VIDEOS: Video[] = [
  {
    id: "1",
    title: "Live Performance Highlights",
    author: "Featured Creator",
    views: "892K views",
    time: "5 hours ago",
    thumbnail: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800&q=80",
    duration: "12:45",
    description: "Catch the best moments from today's live streams and performances."
  },
  {
    id: "2",
    title: "Creator Spotlight Series",
    author: "Platform Team",
    views: "450K views",
    time: "1 day ago",
    thumbnail: "https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?w=800&q=80",
    duration: "28:10",
    description: "Discover talented creators and their unique content offerings."
  },
  {
    id: "3",
    title: "Interactive Experience Guide",
    author: "Creator Support",
    views: "2.1M views",
    time: "3 days ago",
    thumbnail: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=800&q=80",
    duration: "15:00",
    description: "Learn how to engage with interactive features and connected devices."
  },
  {
    id: "4",
    title: "Behind the Scenes",
    author: "Creator Collective",
    views: "300K views",
    time: "1 week ago",
    thumbnail: "https://images.unsplash.com/photo-1509024644558-2f56ce76c490?w=800&q=80",
    duration: "22:30",
    description: "Get an inside look at how creators produce their best content."
  },
  {
    id: "5",
    title: "Community Favorites",
    author: "Viewer Picks",
    views: "150K views",
    time: "2 weeks ago",
    thumbnail: "https://images.unsplash.com/photo-1514306191717-45224512c2d0?w=800&q=80",
    duration: "18:45",
    description: "Top-rated content selected by our community members."
  },
  {
    id: "6",
    title: "New Creator Onboarding",
    author: "Platform Support",
    views: "1.5M views",
    time: "1 month ago",
    thumbnail: "https://images.unsplash.com/photo-1610375461496-02a5f0c32895?w=800&q=80",
    duration: "35:00",
    description: "Everything you need to know to start your creator journey on Change for Strange."
  }
];
