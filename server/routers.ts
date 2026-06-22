import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { videosRouter } from "./routers/videos";
import { notificationsRouter } from "./routers/notifications";
import { profilesRouter } from "./routers/profiles";
import { uploadsRouter } from "./routers/uploads";
import { commentsRouter } from "./routers/comments";
import { streamRouter } from "./routers/stream";
import { recommendationsRouter } from "./routers/recommendations";
import { monetizationRouter } from "./routers/monetization";
import { stripeRouter } from "./routers/stripe";
import { searchRouter } from "./routers/search";

import { categoriesRouter } from "./routers/categories";
import { categoryRankingRouter } from "./routers/categoryRanking";
import { nftRouter } from "./routers/nft";
import { feedsRouter } from "./routers/feeds";
import { verificationsRouter } from "./routers/verifications";
import { emailVerificationRouter } from "./routers/emailVerification";
import { expirationAdminRouter } from "./routers/expirationAdmin";
import { analyticsAdminRouter } from "./routers/analyticsAdmin";
import { categoryAdminRouter } from "./routers/categoryAdmin";
import { creatorProfilesRouter } from "./routers/creatorProfiles";
import { liveChatRouter } from "./routers/liveChat";
import { deviceControlRouter } from "./routers/deviceControl";
import { streamSessionRouter } from "./routers/streamSession";
import { rtmpEndpointsRouter } from "./routers/rtmpEndpoints";
import { obsStreamingRouter } from "./routers/obsStreaming";
import { videoUploadRouter } from "./routers/videoUpload";
import { creatorProfileContentRouter } from "./routers/creatorProfileContent";
import { s3UploadRouter } from "./routers/s3Upload";
import { followersRouter } from "./routers/followers";
import { moderationRouter } from "./routers/moderation";
import { autoTagsRouter } from "./routers/autoTags";
import { analyticsRouter } from "./routers/analytics";
import { credentialsRouter } from "./routers/credentials";
import { tokenRefreshRouter } from "./routers/tokenRefresh";
import { streamingRouter } from "./routers/streaming";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  videos: videosRouter,
  notifications: notificationsRouter,
  profiles: profilesRouter,
  uploads: uploadsRouter,
  comments: commentsRouter,
  stream: streamRouter,
  recommendations: recommendationsRouter,
  monetization: monetizationRouter,
  stripe: stripeRouter,
  search: searchRouter,
  categories: categoriesRouter,
  categoryRanking: categoryRankingRouter,
  nft: nftRouter,
  feeds: feedsRouter,
  verifications: verificationsRouter,
  emailVerification: emailVerificationRouter,
  expirationAdmin: expirationAdminRouter,
  analyticsAdmin: analyticsAdminRouter,
  categoryAdmin: categoryAdminRouter,
  creatorProfiles: creatorProfilesRouter,
  liveChat: liveChatRouter,
  deviceControl: deviceControlRouter,
  streamSession: streamSessionRouter,
  rtmp: rtmpEndpointsRouter,
  obs: obsStreamingRouter,
  videoUpload: videoUploadRouter,
  creatorProfileContent: creatorProfileContentRouter,
  s3Upload: s3UploadRouter,
  followers: followersRouter,
  moderation: moderationRouter,
  autoTags: autoTagsRouter,
  analytics: analyticsRouter,
  credentials: credentialsRouter,
  tokenRefresh: tokenRefreshRouter,
  streaming: streamingRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
