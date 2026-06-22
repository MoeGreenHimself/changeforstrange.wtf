import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { contentNFTs, nftListings, nftOwnership, nftRoyalties, cockCoinWallets } from "../../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

export const nftRouter = router({
  /**
   * Mint content as NFT
   */
  mintContent: protectedProcedure
    .input(
      z.object({
        contentId: z.number(),
        contentType: z.enum(["video", "short", "audio", "photo", "document"]),
        title: z.string(),
        description: z.string().optional(),
        priceInCockCoin: z.number().default(0),
        royaltyPercentage: z.number().min(0).max(100).default(10),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Generate unique token ID
      const tokenId = `${ctx.user.id}-${input.contentType}-${input.contentId}-${Date.now()}`;

      const result = await db
        .insert(contentNFTs)
        .values({
          creatorId: ctx.user.id,
          contentId: input.contentId,
          contentType: input.contentType,
          tokenId,
          title: input.title,
          description: input.description,
          priceInCockCoin: input.priceInCockCoin,
          royaltyPercentage: input.royaltyPercentage,
          isForSale: input.priceInCockCoin > 0 ? 1 : 0,
          currentOwner: ctx.user.id,
        });

      // Fetch the created NFT
      const nftResults = await db
        .select()
        .from(contentNFTs)
        .where(eq(contentNFTs.tokenId, tokenId));
      const nft = nftResults[0];

      // Record ownership
      await db.insert(nftOwnership).values({
        nftId: nft.id,
        newOwner: ctx.user.id,
        transactionType: "mint",
      });

      return nft;
    }),

  /**
   * Get NFTs for creator
   */
  getCreatorNFTs: protectedProcedure
    .input(
      z.object({
        creatorId: z.number().optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const creatorId = input.creatorId || ctx.user.id;

      return db
        .select()
        .from(contentNFTs)
        .where(eq(contentNFTs.creatorId, creatorId))
        .limit(input.limit)
        .offset(input.offset);
    }),

  /**
   * Get user's NFT collection (owned NFTs)
   */
  getUserNFTCollection: protectedProcedure
    .input(
      z.object({
        userId: z.number().optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const userId = input.userId || ctx.user.id;

      return db
        .select()
        .from(contentNFTs)
        .where(eq(contentNFTs.currentOwner, userId))
        .limit(input.limit)
        .offset(input.offset);
    }),

  /**
   * List NFT for sale
   */
  listForSale: protectedProcedure
    .input(
      z.object({
        nftId: z.number(),
        priceInCockCoin: z.number().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Verify ownership
      const nftResults = await db
        .select()
        .from(contentNFTs)
        .where(eq(contentNFTs.id, input.nftId));

      const nft = nftResults[0];

      if (!nft || nft.currentOwner !== ctx.user.id) {
        throw new Error("You do not own this NFT");
      }

      // Update NFT
      await db
        .update(contentNFTs)
        .set({
          priceInCockCoin: input.priceInCockCoin,
          isForSale: 1,
        })
        .where(eq(contentNFTs.id, input.nftId));

      // Create listing
      const listingResult = await db
        .insert(nftListings)
        .values({
          nftId: input.nftId,
          sellerId: ctx.user.id,
          priceInCockCoin: input.priceInCockCoin,
        });

      // Fetch the created listing
      const listingResults = await db
        .select()
        .from(nftListings)
        .where(eq(nftListings.nftId, input.nftId))
        .orderBy(desc(nftListings.id))
        .limit(1);
      const listing = listingResults[0];

      return listing;
    }),

  /**
   * Get active listings
   */
  getActiveListings: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      return db
        .select()
        .from(nftListings)
        .where(eq(nftListings.status, "active"))
        .limit(input.limit)
        .offset(input.offset);
    }),

  /**
   * Purchase NFT with CockCoins
   */
  purchaseNFT: protectedProcedure
    .input(z.object({ nftId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get NFT and listing
      const nftResults = await db
        .select()
        .from(contentNFTs)
        .where(eq(contentNFTs.id, input.nftId));

      const nft = nftResults[0];

      if (!nft) throw new Error("NFT not found");

      const listingResults = await db
        .select()
        .from(nftListings)
        .where(
          and(
            eq(nftListings.nftId, input.nftId),
            eq(nftListings.status, "active")
          )
        );

      const listing = listingResults[0];

      if (!listing || !listing.id) throw new Error("NFT not for sale");

      // Check buyer balance
      const buyerWallets = await db
        .select()
        .from(cockCoinWallets)
        .where(eq(cockCoinWallets.userId, ctx.user.id))
        .limit(1);
      const buyerWallet = buyerWallets[0];

      if (!buyerWallet || buyerWallet.balance < (listing?.priceInCockCoin || 0)) {
        throw new Error("Insufficient CockCoin balance");
      }

      // Get seller wallet
      const sellerWallets = await db
        .select()
        .from(cockCoinWallets)
        .where(eq(cockCoinWallets.userId, listing.sellerId))
        .limit(1);
      const sellerWallet = sellerWallets[0];

      if (!sellerWallet) throw new Error("Seller wallet not found");

      // Calculate royalty
      const royaltyAmount = Math.floor(
        (listing.priceInCockCoin * nft.royaltyPercentage) / 100
      );
      const sellerAmount = listing.priceInCockCoin - royaltyAmount;

      // Update wallets
      await db
        .update(cockCoinWallets)
        .set({
          balance: buyerWallet.balance - listing.priceInCockCoin,
          totalSpent: buyerWallet.totalSpent + listing.priceInCockCoin,
        })
        .where(eq(cockCoinWallets.userId, ctx.user.id));

      await db
        .update(cockCoinWallets)
        .set({
          balance: sellerWallet.balance + sellerAmount,
          totalEarned: sellerWallet.totalEarned + sellerAmount,
        })
        .where(eq(cockCoinWallets.userId, listing.sellerId));

      // Update NFT ownership
      await db
        .update(contentNFTs)
        .set({
          currentOwner: ctx.user.id,
          isForSale: 0,
        })
        .where(eq(contentNFTs.id, input.nftId));

      // Record ownership transfer
      await db.insert(nftOwnership).values({
        nftId: input.nftId,
        previousOwner: listing.sellerId,
        newOwner: ctx.user.id,
        transactionType: "purchase",
        priceInCockCoin: listing.priceInCockCoin,
      });

      // Record royalty
      if (royaltyAmount > 0) {
        await db.insert(nftRoyalties).values({
          nftId: input.nftId,
          creatorId: nft.creatorId,
          buyerId: ctx.user.id,
          salePrice: listing.priceInCockCoin,
          royaltyAmount,
          royaltyPercentage: nft.royaltyPercentage,
          status: "pending",
        });
      }

      // Update listing
      await db
        .update(nftListings)
        .set({
          status: "sold",
          soldAt: new Date().toISOString(),
          soldTo: ctx.user.id,
        })
        .where(eq(nftListings.id, listing.id));

      return {
        success: true,
        nft,
        priceInCockCoin: listing.priceInCockCoin,
      };
    }),

  /**
   * Get NFT details
   */
  getNFT: protectedProcedure
    .input(z.object({ nftId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return null;

      const results = await db
        .select()
        .from(contentNFTs)
        .where(eq(contentNFTs.id, input.nftId));

      return results[0] || null;
    }),

  /**
   * Get creator royalties
   */
  getRoyalties: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const results = await db
        .select()
        .from(nftRoyalties)
        .where(eq(nftRoyalties.creatorId, ctx.user.id))
        .limit(input.limit)
        .offset(input.offset);
      return results || [];
    }),

  /**
   * Get total royalty earnings
   */
  getTotalRoyaltyEarnings: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return 0;

    const royalties = await db
      .select()
      .from(nftRoyalties)
      .where(eq(nftRoyalties.creatorId, ctx.user.id));

    return royalties.reduce((sum: number, r: any) => sum + (r.royaltyAmount || 0), 0);
  }),
});
