import { router, adminProcedure, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { getDb } from '../db';
import { categories } from '../../drizzle/schema';
import { eq, asc } from 'drizzle-orm';

export const categoryAdminRouter = router({
  /**
   * Get all categories (public - for display)
   */
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    try {
      const allCategories = await db
        .select()
        .from(categories)
        .where(eq(categories.isActive, 1))
        .orderBy(asc(categories.displayOrder));

      return allCategories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw new Error('Failed to fetch categories');
    }
  }),

  /**
   * Get all categories including inactive (admin only)
   */
  getAllAdmin: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database not available');

    try {
      const allCategories = await db
        .select()
        .from(categories)
        .orderBy(asc(categories.displayOrder));

      return allCategories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw new Error('Failed to fetch categories');
    }
  }),

  /**
   * Get single category by ID
   */
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        const category = await db
          .select()
          .from(categories)
          .where(eq(categories.id, input.id));

        return category[0] || null;
      } catch (error) {
        console.error('Error fetching category:', error);
        throw new Error('Failed to fetch category');
      }
    }),

  /**
   * Create new category (admin only)
   */
  create: adminProcedure
    .input(
      z.object({
        name: z.string().min(1).max(100),
        slug: z.string().min(1).max(100),
        description: z.string().optional(),
        icon: z.string().default('Video'),
        bannerColor: z.string().default('from-blue-500 to-purple-500'),
        bannerImage: z.string().optional(),
        displayOrder: z.number().default(0),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        // Check if category with same name or slug already exists
        const existing = await db
          .select()
          .from(categories)
          .where(eq(categories.name, input.name));

        if (existing.length > 0) {
          throw new Error('Category with this name already exists');
        }

        const result = await db.insert(categories).values({
          name: input.name,
          slug: input.slug,
          description: input.description,
          icon: input.icon,
          bannerColor: input.bannerColor,
          bannerImage: input.bannerImage,
          displayOrder: input.displayOrder,
          isActive: 1,
        });

        console.log(`[CategoryAdmin] Created category: ${input.name}`);
        return { success: true, id: 1 };
      } catch (error) {
        console.error('Error creating category:', error);
        throw new Error('Failed to create category');
      }
    }),

  /**
   * Update category (admin only)
   */
  update: adminProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(100).optional(),
        slug: z.string().min(1).max(100).optional(),
        description: z.string().optional(),
        icon: z.string().optional(),
        bannerColor: z.string().optional(),
        bannerImage: z.string().optional(),
        displayOrder: z.number().optional(),
        isActive: z.number().min(0).max(1).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        const { id, ...updateData } = input;

        // Build update object with only provided fields
        const updateValues: any = {};
        if (updateData.name !== undefined) updateValues.name = updateData.name;
        if (updateData.slug !== undefined) updateValues.slug = updateData.slug;
        if (updateData.description !== undefined)
          updateValues.description = updateData.description;
        if (updateData.icon !== undefined) updateValues.icon = updateData.icon;
        if (updateData.bannerColor !== undefined)
          updateValues.bannerColor = updateData.bannerColor;
        if (updateData.bannerImage !== undefined)
          updateValues.bannerImage = updateData.bannerImage;
        if (updateData.displayOrder !== undefined)
          updateValues.displayOrder = updateData.displayOrder;
        if (updateData.isActive !== undefined)
          updateValues.isActive = updateData.isActive;

        await db.update(categories).set(updateValues).where(eq(categories.id, id));

        console.log(`[CategoryAdmin] Updated category ID: ${id}`);
        return { success: true };
      } catch (error) {
        console.error('Error updating category:', error);
        throw new Error('Failed to update category');
      }
    }),

  /**
   * Delete category (admin only)
   */
  delete: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        await db.delete(categories).where(eq(categories.id, input.id));

        console.log(`[CategoryAdmin] Deleted category ID: ${input.id}`);
        return { success: true };
      } catch (error) {
        console.error('Error deleting category:', error);
        throw new Error('Failed to delete category');
      }
    }),

  /**
   * Reorder categories
   */
  reorder: adminProcedure
    .input(
      z.object({
        categoryIds: z.array(z.number()),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        for (let i = 0; i < input.categoryIds.length; i++) {
          await db
            .update(categories)
            .set({ displayOrder: i })
            .where(eq(categories.id, input.categoryIds[i]));
        }

        console.log('[CategoryAdmin] Reordered categories');
        return { success: true };
      } catch (error) {
        console.error('Error reordering categories:', error);
        throw new Error('Failed to reorder categories');
      }
    }),

  /**
   * Bulk update category status
   */
  toggleActive: adminProcedure
    .input(
      z.object({
        id: z.number(),
        isActive: z.number().min(0).max(1),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      try {
        await db
          .update(categories)
          .set({ isActive: input.isActive })
          .where(eq(categories.id, input.id));

        console.log(`[CategoryAdmin] Toggled category ${input.id} active: ${input.isActive}`);
        return { success: true };
      } catch (error) {
        console.error('Error toggling category:', error);
        throw new Error('Failed to toggle category');
      }
    }),
});
