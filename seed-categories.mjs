import mysql from 'mysql2/promise';

const categories = [
  {
    name: 'Popular',
    slug: 'popular',
    description: 'Most viewed and trending content',
    icon: 'Star',
    bannerColor: 'from-yellow-500 to-orange-500',
    displayOrder: 1,
  },
  {
    name: 'New Releases',
    slug: 'new-releases',
    description: 'Latest content added to the platform',
    icon: 'Zap',
    bannerColor: 'from-blue-500 to-cyan-500',
    displayOrder: 2,
  },
  {
    name: 'Top Rated',
    slug: 'top-rated',
    description: 'Highest rated content by viewers',
    icon: 'Trophy',
    bannerColor: 'from-purple-500 to-pink-500',
    displayOrder: 3,
  },
  {
    name: 'Featured',
    slug: 'featured',
    description: 'Handpicked featured content',
    icon: 'Heart',
    bannerColor: 'from-red-500 to-rose-500',
    displayOrder: 4,
  },
  {
    name: 'Trending',
    slug: 'trending',
    description: 'Currently trending content',
    icon: 'TrendingUp',
    bannerColor: 'from-green-500 to-emerald-500',
    displayOrder: 5,
  },
  {
    name: 'Recommended',
    slug: 'recommended',
    description: 'Personalized recommendations for you',
    icon: 'Sparkles',
    bannerColor: 'from-indigo-500 to-purple-500',
    displayOrder: 6,
  },
];

async function seedCategories() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'change_for_strange',
    });

    console.log('Connected to database');

    // Check if categories already exist
    const [existingCategories] = await connection.execute(
      'SELECT COUNT(*) as count FROM categories'
    );

    if (existingCategories[0].count > 0) {
      console.log(`Found ${existingCategories[0].count} existing categories. Skipping seed.`);
      await connection.end();
      return;
    }

    // Insert categories
    for (const category of categories) {
      await connection.execute(
        `INSERT INTO categories (name, slug, description, icon, bannerColor, displayOrder, isActive, createdAt, updatedAt) 
         VALUES (?, ?, ?, ?, ?, ?, 1, NOW(), NOW())`,
        [
          category.name,
          category.slug,
          category.description,
          category.icon,
          category.bannerColor,
          category.displayOrder,
        ]
      );
      console.log(`✓ Created category: ${category.name}`);
    }

    console.log('✓ Categories seeded successfully');
    await connection.end();
  } catch (error) {
    console.error('Error seeding categories:', error);
    process.exit(1);
  }
}

seedCategories();
