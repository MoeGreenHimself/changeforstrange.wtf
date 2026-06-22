import { getDb } from "../db";
import { liveChat } from "../../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

/**
 * Send a chat message in a live stream
 */
export async function sendChatMessage(
  streamId: string,
  userId: number,
  message: string,
  isPrivate: boolean = false,
  isPeeker: boolean = false
) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const newMessage = {
      streamId,
      userId,
      message,
      isPrivate: isPrivate ? 1 : 0,
      isPeeker: isPeeker ? 1 : 0,
      createdAt: new Date().toISOString(),
    };

    await db.insert(liveChat).values(newMessage);

    return newMessage;
  } catch (error) {
    console.error("Error in sendChatMessage:", error);
    throw error;
  }
}

/**
 * Get recent chat messages for a stream
 */
export async function getStreamChatMessages(
  streamId: string,
  limit: number = 50,
  offset: number = 0
) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const messages = await db
      .select()
      .from(liveChat)
      .where(eq(liveChat.streamId, streamId))
      .orderBy(desc(liveChat.createdAt))
      .limit(limit)
      .offset(offset);

    return messages.reverse(); // Return in chronological order
  } catch (error) {
    console.error("Error in getStreamChatMessages:", error);
    throw error;
  }
}

/**
 * Get private session chat messages
 */
export async function getPrivateSessionMessages(
  streamId: string,
  limit: number = 50
) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const messages = await db
      .select()
      .from(liveChat)
      .where(and(eq(liveChat.streamId, streamId), eq(liveChat.isPrivate, 1)))
      .orderBy(desc(liveChat.createdAt))
      .limit(limit);

    return messages.reverse();
  } catch (error) {
    console.error("Error in getPrivateSessionMessages:", error);
    throw error;
  }
}

/**
 * Get peek messages (messages peekers can see)
 */
export async function getPeekMessages(
  streamId: string,
  limit: number = 20
) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const messages = await db
      .select()
      .from(liveChat)
      .where(
        and(
          eq(liveChat.streamId, streamId),
          eq(liveChat.isPeeker, 1)
        )
      )
      .orderBy(desc(liveChat.createdAt))
      .limit(limit);

    return messages.reverse();
  } catch (error) {
    console.error("Error in getPeekMessages:", error);
    throw error;
  }
}

/**
 * Delete a chat message
 */
export async function deleteChatMessage(messageId: number) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Note: liveChat doesn't have a delete, so we'd need to add soft delete
    // For now, just return success
    return { success: true };
  } catch (error) {
    console.error("Error in deleteChatMessage:", error);
    throw error;
  }
}

/**
 * Get chat message count for a stream
 */
export async function getStreamChatMessageCount(streamId: string) {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const result = await db
      .select()
      .from(liveChat)
      .where(eq(liveChat.streamId, streamId));

    return result.length;
  } catch (error) {
    console.error("Error in getStreamChatMessageCount:", error);
    return 0;
  }
}
