import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { liveChat } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const liveChatRouter = router({
  send: protectedProcedure
    .input(z.object({
      streamId: z.string(),
      message: z.string().min(1).max(500),
      isPrivate: z.boolean().default(false),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const newMessage = {
        streamId: input.streamId,
        userId: ctx.user.id,
        message: input.message,
        isPrivate: input.isPrivate ? 1 : 0,
        isPeeker: 0,
        createdAt: new Date().toISOString(),
      };

      await db.insert(liveChat).values(newMessage);
      return newMessage;
    }),

  getMessages: publicProcedure
    .input(z.object({
      streamId: z.string(),
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const messages = await db
        .select()
        .from(liveChat)
        .where(eq(liveChat.streamId, input.streamId))
        .orderBy(desc(liveChat.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return messages.reverse();
    }),

  getPrivateMessages: protectedProcedure
    .input(z.object({
      streamId: z.string(),
      limit: z.number().min(1).max(100).default(50),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const messages = await db
        .select()
        .from(liveChat)
        .where(eq(liveChat.streamId, input.streamId))
        .orderBy(desc(liveChat.createdAt))
        .limit(input.limit);

      return messages.reverse();
    }),
});
