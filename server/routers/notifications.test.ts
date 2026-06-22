import { describe, it, expect, beforeEach } from "vitest";
import {
  createNotification,
  getUnreadNotifications,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../db/notifications";

describe("Notifications System", () => {
  const testUserId = 1;

  beforeEach(async () => {
    // Clean up before each test
    try {
      await deleteAllNotifications(testUserId);
    } catch {
      // Ignore if no notifications
    }
  });

  it("should create a notification", async () => {
    const result = await createNotification(
      testUserId,
      "live_stream",
      "Test Stream",
      "Test creator is live",
      undefined,
      2
    );
    expect(result).toBeDefined();
  });

  it("should get unread notifications", async () => {
    await createNotification(
      testUserId,
      "video_upload",
      "New Video",
      "Test creator uploaded a video",
      1,
      2
    );

    const notifs = await getUnreadNotifications(testUserId, 10);
    expect(notifs.length).toBeGreaterThan(0);
    expect(notifs[0].title).toBe("New Video");
  });

  it("should get all notifications", async () => {
    await createNotification(
      testUserId,
      "live_stream",
      "Live Now",
      "Creator is streaming",
      undefined,
      2
    );

    const notifs = await getNotifications(testUserId, 10, 0);
    expect(notifs.length).toBeGreaterThan(0);
  });

  it("should get unread count", async () => {
    await createNotification(
      testUserId,
      "new_follower",
      "New Follower",
      "Someone followed you",
      undefined,
      3
    );

    const count = await getUnreadCount(testUserId);
    expect(count).toBeGreaterThan(0);
  });

  it("should mark notification as read", async () => {
    const result = await createNotification(
      testUserId,
      "live_stream",
      "Test",
      "Test",
      undefined,
      2
    );

    // Get the notification ID from the result
    const notifs = await getUnreadNotifications(testUserId, 1);
    if (notifs.length > 0) {
      await markAsRead(notifs[0].id);
      const unreadAfter = await getUnreadCount(testUserId);
      expect(unreadAfter).toBe(0);
    }
  });

  it("should mark all notifications as read", async () => {
    await createNotification(
      testUserId,
      "video_upload",
      "Video 1",
      "Test",
      1,
      2
    );
    await createNotification(
      testUserId,
      "live_stream",
      "Stream 1",
      "Test",
      undefined,
      3
    );

    await markAllAsRead(testUserId);
    const count = await getUnreadCount(testUserId);
    expect(count).toBe(0);
  });

  it("should delete a notification", async () => {
    await createNotification(
      testUserId,
      "live_stream",
      "Test",
      "Test",
      undefined,
      2
    );

    const notifs = await getUnreadNotifications(testUserId, 1);
    if (notifs.length > 0) {
      await deleteNotification(notifs[0].id);
      const remaining = await getUnreadNotifications(testUserId, 10);
      expect(remaining.length).toBe(0);
    }
  });

  it("should delete all notifications for a user", async () => {
    await createNotification(
      testUserId,
      "video_upload",
      "Video",
      "Test",
      1,
      2
    );
    await createNotification(
      testUserId,
      "live_stream",
      "Stream",
      "Test",
      undefined,
      3
    );

    await deleteAllNotifications(testUserId);
    const notifs = await getNotifications(testUserId, 10, 0);
    expect(notifs.length).toBe(0);
  });
});
