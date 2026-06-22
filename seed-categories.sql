INSERT INTO categories (name, slug, description, icon, bannerColor, displayOrder, isActive, createdAt, updatedAt) VALUES
('Popular', 'popular', 'Most viewed and trending content', 'Star', 'from-yellow-500 to-orange-500', 1, 1, NOW(), NOW()),
('New Releases', 'new-releases', 'Latest content added to the platform', 'Zap', 'from-blue-500 to-cyan-500', 2, 1, NOW(), NOW()),
('Top Rated', 'top-rated', 'Highest rated content by viewers', 'Trophy', 'from-purple-500 to-pink-500', 3, 1, NOW(), NOW()),
('Featured', 'featured', 'Handpicked featured content', 'Heart', 'from-red-500 to-rose-500', 4, 1, NOW(), NOW()),
('Trending', 'trending', 'Currently trending content', 'TrendingUp', 'from-green-500 to-emerald-500', 5, 1, NOW(), NOW()),
('Recommended', 'recommended', 'Personalized recommendations for you', 'Sparkles', 'from-indigo-500 to-purple-500', 6, 1, NOW(), NOW());
