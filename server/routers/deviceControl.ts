import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { deviceControl, creatorDevices } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const deviceControlRouter = router({
  sendCommand: protectedProcedure
    .input(z.object({
      streamId: z.string(),
      deviceType: z.enum(["lovense", "wevibe", "other"]),
      command: z.string().min(1).max(255),
      intensity: z.number().min(0).max(100).optional(),
      duration: z.number().min(0).optional(),
      pattern: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const newCommand = {
        streamId: input.streamId,
        userId: ctx.user.id,
        deviceType: input.deviceType,
        command: input.command,
        intensity: input.intensity || null,
        duration: input.duration || null,
        pattern: input.pattern || null,
        createdAt: new Date().toISOString(),
      };

      await db.insert(deviceControl).values(newCommand);
      return newCommand;
    }),

  getConnectedDevices: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];

      const devices = await db
        .select()
        .from(creatorDevices)
        .where(eq(creatorDevices.creatorId, ctx.user.id));

      return devices;
    }),

  connectDevice: protectedProcedure
    .input(z.object({
      deviceType: z.enum(["lovense", "wevibe", "other"]),
      deviceId: z.string(),
      deviceName: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const newDevice = {
        creatorId: ctx.user.id,
        deviceType: input.deviceType,
        deviceId: input.deviceId,
        deviceName: input.deviceName,
        isConnected: 1,
        lastConnectedAt: new Date().toISOString(),
        disconnectedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await db.insert(creatorDevices).values(newDevice);
      return newDevice;
    }),

  disconnectDevice: protectedProcedure
    .input(z.object({
      deviceId: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const now = new Date().toISOString();
      await db
        .update(creatorDevices)
        .set({
          isConnected: 0,
          disconnectedAt: now,
          updatedAt: now,
        })
        .where(eq(creatorDevices.deviceId, input.deviceId));

      return { success: true };
    }),
});
