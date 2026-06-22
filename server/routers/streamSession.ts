import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { streamSessions } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const streamSessionRouter = router({
  togglePrivateMode: protectedProcedure
    .input(z.object({
      streamId: z.string(),
      isPrivate: z.boolean(),
      privateUserId: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const now = new Date().toISOString();

      // Check if session exists
      const existing = await db
        .select()
        .from(streamSessions)
        .where(eq(streamSessions.streamId, input.streamId));

      if (existing.length > 0) {
        // Update existing
        await db
          .update(streamSessions)
          .set({
            isPrivate: input.isPrivate ? 1 : 0,
            privateUserId: input.privateUserId || null,
            updatedAt: now,
          })
          .where(eq(streamSessions.streamId, input.streamId));
      } else {
        // Create new
        await db.insert(streamSessions).values({
          streamId: input.streamId,
          isPrivate: input.isPrivate ? 1 : 0,
          privateUserId: input.privateUserId || null,
          peekerUserIds: null,
          peekStartedAt: null,
          peekDurationSeconds: 60,
          createdAt: now,
          updatedAt: now,
        });
      }

      return { success: true };
    }),

  getSessionStatus: publicProcedure
    .input(z.object({
      streamId: z.string(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      const session = await db
        .select()
        .from(streamSessions)
        .where(eq(streamSessions.streamId, input.streamId));

      if (session.length === 0) {
        return {
          streamId: input.streamId,
          isPrivate: false,
          privateUserId: null,
          peekerUserIds: [],
        };
      }

      const s = session[0];
      return {
        streamId: input.streamId,
        isPrivate: s.isPrivate === 1,
        privateUserId: s.privateUserId,
        peekerUserIds: s.peekerUserIds ? JSON.parse(s.peekerUserIds) : [],
      };
    }),

  addPeeker: protectedProcedure
    .input(z.object({
      streamId: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const session = await db
        .select()
        .from(streamSessions)
        .where(eq(streamSessions.streamId, input.streamId));

      if (session.length === 0) {
        throw new Error("Stream session not found");
      }

      const s = session[0];
      const peekers = s.peekerUserIds ? JSON.parse(s.peekerUserIds) : [];

      if (!peekers.includes(ctx.user.id)) {
        peekers.push(ctx.user.id);
      }

      const now = new Date().toISOString();
      await db
        .update(streamSessions)
        .set({
          peekerUserIds: JSON.stringify(peekers),
          peekStartedAt: now,
          updatedAt: now,
        })
        .where(eq(streamSessions.streamId, input.streamId));

      return { success: true, peekDurationSeconds: s.peekDurationSeconds };
    }),

  removePeeker: protectedProcedure
    .input(z.object({
      streamId: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const session = await db
        .select()
        .from(streamSessions)
        .where(eq(streamSessions.streamId, input.streamId));

      if (session.length === 0) {
        return { success: true };
      }

      const s = session[0];
      const peekers = s.peekerUserIds ? JSON.parse(s.peekerUserIds) : [];
      const filtered = peekers.filter((id: number) => id !== ctx.user.id);

      await db
        .update(streamSessions)
        .set({
          peekerUserIds: JSON.stringify(filtered),
          updatedAt: new Date().toISOString(),
        })
        .where(eq(streamSessions.streamId, input.streamId));

      return { success: true };
    }),
});
