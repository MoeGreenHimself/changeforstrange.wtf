import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const categories = [
  { name: 'Lesbian', slug: 'lesbian', description: 'Lesbian adult content' },
  { name: 'Transgender', slug: 'transgender', description: 'Transgender adult content' },
  { name: 'Hentai', slug: 'hentai', description: 'Anime and hentai content' },
  { name: 'MILF', slug: 'milf', description: 'Mature women content' },
  { name: 'Anal', slug: 'anal', description: 'Anal adult content' },
  { name: 'Mature', slug: 'mature', description: 'Mature adult content' },
  { name: 'Big Tits', slug: 'big-tits', description: 'Big tits content' },
  { name: 'Femboy', slug: 'femboy', description: 'Femboy content' },
  { name: 'Queer', slug: 'queer', description: 'Queer adult content' },
  { name: '18+ Teen', slug: '18-teen', description: 'Young adult content' },
  { name: 'Brunettes', slug: 'brunettes', description: 'Brunette performers' },
  { name: 'Blondes', slug: 'blondes', description: 'Blonde performers' },
  { name: 'Redheads', slug: 'redheads', description: 'Redhead performers' },
  { name: 'Asian', slug: 'asian', description: 'Asian performers' },
  { name: 'Latina', slug: 'latina', description: 'Latina performers' },
  { name: 'Ebony', slug: 'ebony', description: 'Ebony performers' },
  { name: 'Compilations', slug: 'compilations', description: 'Compilation videos' },
  { name: 'PMV', slug: 'pmv', description: 'Music videos' },
  { name: 'Hardcore', slug: 'hardcore', description: 'Hardcore adult content' },
  { name: 'DILF', slug: 'dilf', description: 'Mature men content' },
];

async function seedCategories() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('DATABASE_URL environment variable is not set');
    process.exit(1);
  }

  const url = new URL(dbUrl);
  const config = {
    host: url.hostname,
    port: url.port || 3306,
    user: url.username,
    password: url.password,
    database: url.pathname.slice(1),
    ssl: { rejectUnauthorized: false },
  };

  try {
    const connection = await mysql.createConnection(config);
    console.log('Connected to database');

    // Clear existing categories
    await connection.execute('DELETE FROM categories');
    console.log('Cleared existing categories');

    // Insert new categories
    for (const category of categories) {
      await connection.execute(
        'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)',
        [category.name, category.slug, category.description]
      );
    }

    console.log(`✓ Successfully seeded ${categories.length} categories`);
    await connection.end();
  } catch (error) {
    console.error('Error seeding categories:', error);
    process.exit(1);
  }
}

seedCategories();
