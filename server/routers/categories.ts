import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { categories } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const categoriesRouter = router({
  /**
   * Get all categories
   */
  getAll: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return [];

    try {
      const result = await db
        .select({
          id: categories.id,
          name: categories.name,
          slug: categories.slug,
          description: categories.description,
        })
        .from(categories);

      return result;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }),

  /**
   * Get category by ID
   */
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const result = await db
          .select({
            id: categories.id,
            name: categories.name,
            slug: categories.slug,
            description: categories.description,
          })
          .from(categories)
          .where(eq(categories.id, input.id));

        return result[0] || null;
      } catch (error) {
        console.error('Error fetching category by ID:', error);
        return null;
      }
    }),

  /**
   * Get category by slug
   */
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const result = await db
          .select({
            id: categories.id,
            name: categories.name,
            slug: categories.slug,
            description: categories.description,
          })
          .from(categories)
          .where(eq(categories.slug, input.slug));

        return result[0] || null;
      } catch (error) {
        console.error('Error fetching category by slug:', error);
        return null;
      }
    }),

  /**
   * Admin: Create new category
   */
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(100),
        slug: z.string().min(1).max(100),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Only admins can create categories");
      }

      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      try {
        await db
          .insert(categories)
          .values({
            name: input.name,
            slug: input.slug,
            description: input.description,
          });

        const result = await db
          .select({
            id: categories.id,
            name: categories.name,
            slug: categories.slug,
            description: categories.description,
          })
          .from(categories)
          .where(eq(categories.slug, input.slug))
          .limit(1);

        return { success: true, id: result[0]?.id || 0 };
      } catch (error) {
        console.error('Error creating category:', error);
        throw error;
      }
    }),

  /**
   * Admin: Update category
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(100).optional(),
        slug: z.string().min(1).max(100).optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Only admins can update categories");
      }

      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      try {
        const updateData: any = {};
        if (input.name) updateData.name = input.name;
        if (input.slug) updateData.slug = input.slug;
        if (input.description !== undefined) updateData.description = input.description;

        await db
          .update(categories)
          .set(updateData)
          .where(eq(categories.id, input.id));

        return { success: true };
      } catch (error) {
        console.error('Error updating category:', error);
        throw error;
      }
    }),

  /**
   * Admin: Delete category
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new Error("Only admins can delete categories");
      }

      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      try {
        await db
          .delete(categories)
          .where(eq(categories.id, input.id));

        return { success: true };
      } catch (error) {
        console.error('Error deleting category:', error);
        throw error;
      }
    }),
});
