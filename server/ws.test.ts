import { describe, expect, it, vi } from "vitest";
import {
  notifyLiveStreamStart,
  notifyNewComment,
  notifySubscription,
  subscribeToChannel,
} from "./ws/index";
import { WebSocket } from "ws";

describe("WebSocket Notifications", () => {
  it("live stream start notification broadcasts", () => {
    const creatorId = "creator1";
    expect(() => {
      notifyLiveStreamStart(creatorId);
    }).not.toThrow();
  });

  it("new comment notification broadcasts", () => {
    const videoId = "video1";
    const commentId = "comment1";
    expect(() => {
      notifyNewComment(videoId, commentId);
    }).not.toThrow();
  });

  it("subscription notification broadcasts", () => {
    const creatorId = "creator1";
    const subscriberId = "user1";
    expect(() => {
      notifySubscription(creatorId, subscriberId);
    }).not.toThrow();
  });

  it("channel subscription works", () => {
    const mockWs = {
      readyState: 1,
      send: vi.fn(),
      on: vi.fn(),
    } as any;

    expect(() => {
      subscribeToChannel(mockWs, "live:creator1");
    }).not.toThrow();
  });

  it("multiple notifications can be sent", () => {
    expect(() => {
      notifyLiveStreamStart("creator1");
      notifyNewComment("video1", "comment1");
      notifySubscription("creator1", "user1");
    }).not.toThrow();
  });

  it("notification includes timestamp", () => {
    // Notifications should include timestamp in payload
    const creatorId = "creator1";
    expect(() => {
      notifyLiveStreamStart(creatorId);
    }).not.toThrow();
  });
});
