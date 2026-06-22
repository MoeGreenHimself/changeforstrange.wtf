import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe("uploads router", () => {
  it("getStorageProviders returns list of available providers", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const providers = await caller.uploads.getStorageProviders();

    expect(Array.isArray(providers)).toBe(true);
  });

  it("getConnectedStorages returns empty list for new user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const storages = await caller.uploads.getConnectedStorages();

    expect(Array.isArray(storages)).toBe(true);
  });

  it("initiateUpload requires storage connection", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.uploads.initiateUpload({
        storageConnectionId: 999,
        fileName: "test.mp4",
        fileSize: 1024000,
        mimeType: "video/mp4",
      });
      expect.fail("Should have thrown error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("updateUploadProgress requires valid upload job", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.uploads.updateUploadProgress({
        uploadJobId: 999,
        progress: 50,
      });
      expect.fail("Should have thrown error");
    } catch (error: any) {
      expect(error.code).toBe("NOT_FOUND");
    }
  });

  it("cancelUpload requires valid upload job", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.uploads.cancelUpload({
        uploadJobId: 999,
      });
      expect.fail("Should have thrown error");
    } catch (error: any) {
      expect(error.code).toBe("NOT_FOUND");
    }
  });

  it("getUploadHistory returns array", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const history = await caller.uploads.getUploadHistory({
      limit: 20,
      offset: 0,
    });

    expect(Array.isArray(history)).toBe(true);
  });
});
