import { index, int, mysqlTable, text, timestamp, varchar, tinyint, boolean, json, mysqlEnum, longtext, decimal } from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

export const ageVerifications = mysqlTable("ageVerifications", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	verifiedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp({ mode: 'string' }),
},
(table) => [
	index("ageVerifications_userId_unique").on(table.userId),
]);


export const categories = mysqlTable("categories", {
id: int().autoincrement().notNull(),
name: varchar({ length: 100 }).notNull(),
slug: varchar({ length: 100 }).notNull(),
description: text(),
icon: varchar({ length: 50 }).notNull().default('Music'),
bannerColor: varchar({ length: 50 }).notNull().default('from-pink-500 to-rose-500'),
bannerImage: text(),
isActive: tinyint().default(1).notNull(),
displayOrder: int().default(0).notNull(),
categoryScore: decimal({ precision: 10, scale: 2 }).default('0.00').notNull(),
createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
index("categories_name_unique").on(table.name),
index("categories_slug_unique").on(table.slug),
]);
export const contentPreferences = mysqlTable("contentPreferences", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	sfwOnly: tinyint().default(0).notNull(),
	blockedCreators: text().notNull(),
	mutedWords: text().notNull(),
	allowNotifications: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("contentPreferences_userId_unique").on(table.userId),
]);

export const followers = mysqlTable("followers", {
	id: int().autoincrement().notNull(),
	followerId: int().notNull(),
	followingId: int().notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
});

export const notificationPreferences = mysqlTable("notificationPreferences", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	inAppToasts: tinyint().default(1).notNull(),
	pushNotifications: tinyint().default(1).notNull(),
	emailNotifications: tinyint().default(1).notNull(),
	notificationCenter: tinyint().default(1).notNull(),
	videoUploadNotifications: tinyint().default(1).notNull(),
	creatorVerifiedNotifications: tinyint().default(1).notNull(),
	newFollowerNotifications: tinyint().default(1).notNull(),
	commentNotifications: tinyint().default(1).notNull(),
	liveStreamNotifications: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("notificationPreferences_userId_unique").on(table.userId),
]);

export const notifications = mysqlTable("notifications", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	type: mysqlEnum(['video_upload','creator_verified','new_follower','comment','live_stream','system','expiration_30_day_warning','expiration_7_day_warning','verification_expired']).notNull(),
	title: varchar({ length: 255 }).notNull(),
	message: text(),
	relatedVideoId: int(),
	relatedUserId: int(),
	isRead: tinyint().default(0).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
});

export const storageConnections = mysqlTable("storageConnections", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	providerId: int().notNull(),
	accessToken: text().notNull(),
	refreshToken: text(),
	tokenExpiresAt: timestamp({ mode: 'string' }),
	storageQuota: varchar({ length: 50 }),
	storageUsed: varchar({ length: 50 }),
	folderPath: varchar({ length: 500 }),
	isActive: tinyint().default(1).notNull(),
	connectedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	disconnectedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const storageProviders = mysqlTable("storageProviders", {
	id: int().autoincrement().notNull(),
	name: varchar({ length: 100 }).notNull(),
	type: mysqlEnum(['google_drive','dropbox','onedrive','icloud','terabox','s3','minio','nextcloud']).notNull(),
	description: text(),
	clientId: varchar({ length: 255 }),
	clientSecret: varchar({ length: 255 }),
	oauthUrl: varchar({ length: 500 }),
	apiUrl: varchar({ length: 500 }),
	isActive: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("storageProviders_name_unique").on(table.name),
]);

export const streamingProfiles = mysqlTable("streamingProfiles", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	platform: varchar({ length: 50 }).notNull(),
	username: varchar({ length: 255 }).notNull(),
	streamUrl: varchar({ length: 500 }),
	embedUrl: varchar({ length: 500 }),
	isActive: tinyint().default(1).notNull(),
	verifiedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("streamingProfiles_userId_unique").on(table.userId),
]);

export const uploadJobs = mysqlTable("uploadJobs", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	storageConnectionId: int().notNull(),
	fileName: varchar({ length: 500 }).notNull(),
	fileSize: varchar({ length: 50 }).notNull(),
	mimeType: varchar({ length: 100 }).notNull(),
	uploadProgress: int().default(0).notNull(),
	status: mysqlEnum(['pending','uploading','processing','completed','failed']).default('pending').notNull(),
	remoteFileId: varchar({ length: 500 }),
	remoteFileUrl: varchar({ length: 1000 }),
	errorMessage: text(),
	startedAt: timestamp({ mode: 'string' }),
	completedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const userProfiles = mysqlTable("userProfiles", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	bio: text(),
	avatar: varchar({ length: 500 }),
	banner: varchar({ length: 500 }),
	wallpaper: varchar({ length: 500 }),
	wallpaperPosition: varchar({ length: 50 }).default('center'),
	wallpaperOpacity: int().default(100),
	avatarBorder: varchar({ length: 50 }).default('gold'),
	avatarSize: varchar({ length: 20 }).default('large'),
	bannerHeight: int().default(300),
	themeColor: varchar({ length: 7 }).default('#FFD700'),
	website: varchar({ length: 255 }),
	twitter: varchar({ length: 100 }),
	instagram: varchar({ length: 100 }),
	tiktok: varchar({ length: 100 }),
	youtube: varchar({ length: 100 }),
	followerCount: int().default(0).notNull(),
	followingCount: int().default(0).notNull(),
	totalViews: int().default(0).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("userProfiles_userId_unique").on(table.userId),
]);

export const userRoles = mysqlTable("userRoles", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	creatorRole: mysqlEnum(['consumer','creator','verified_creator','admin']).default('consumer').notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("userRoles_userId_unique").on(table.userId),
]);

export const userVerifications = mysqlTable("userVerifications", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	verificationStatus: mysqlEnum(['pending','approved','rejected']).default('pending').notNull(),
	documentType: mysqlEnum(['passport','driver_license','national_id']).notNull(),
	documentUrl: varchar({ length: 500 }).notNull(),
	selfieUrl: varchar({ length: 500 }),
	addressProofUrl: varchar({ length: 500 }),
	submittedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	approvedAt: timestamp({ mode: 'string' }),
	rejectionReason: text(),
	isAgeVerified: tinyint().default(0).notNull(),
	ageVerifiedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("userVerifications_userId_unique").on(table.userId),
]);

export const userWallets = mysqlTable("userWallets", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	walletAddress: varchar({ length: 255 }).notNull(),
	chain: mysqlEnum(['ethereum','polygon','solana','arbitrum','optimism']).notNull(),
	balance: varchar({ length: 50 }).default('0').notNull(),
	connectedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	disconnectedAt: timestamp({ mode: 'string' }),
	isActive: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("userWallets_walletAddress_unique").on(table.walletAddress),
]);

export const users = mysqlTable("users", {
	id: int().autoincrement().notNull(),
	openId: varchar({ length: 64 }).notNull(),
	name: text(),
	email: varchar({ length: 320 }),
	loginMethod: varchar({ length: 64 }),
	role: mysqlEnum(['user','admin']).default('user').notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	lastSignedIn: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("users_openId_unique").on(table.openId),
]);

export const videoContentRatings = mysqlTable("videoContentRatings", {
	id: int().autoincrement().notNull(),
	videoId: int().notNull(),
	rating: mysqlEnum(['sfw','nsfw','restricted']).default('sfw').notNull(),
	ratedBy: int(),
	ratedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("videoContentRatings_videoId_unique").on(table.videoId),
]);

export const videoMetadata = mysqlTable("videoMetadata", {
	id: int().autoincrement().notNull(),
	videoId: int().notNull(),
	uploadJobId: int().notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	category: varchar({ length: 100 }).notNull(),
	tags: text(),
	duration: int(),
	resolution: varchar({ length: 50 }),
	codec: varchar({ length: 50 }),
	bitrate: varchar({ length: 50 }),
	fps: varchar({ length: 10 }),
	thumbnail: varchar({ length: 1000 }),
	isProcessing: tinyint().default(1).notNull(),
	processingProgress: int().default(0).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("videoMetadata_videoId_unique").on(table.videoId),
]);

export const videoTags = mysqlTable("videoTags", {
	id: int().autoincrement().notNull(),
	videoId: int().notNull(),
	tag: varchar({ length: 100 }).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
});

export const videos = mysqlTable("videos", {
	id: int().autoincrement().notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	creatorId: int().notNull(),
	categoryId: int().notNull(),
	videoUrl: varchar({ length: 512 }).notNull(),
	thumbnailUrl: varchar({ length: 512 }),
	duration: int(),
	viewCount: int().default(0).notNull(),
	isLiveStream: tinyint().default(0).notNull(),
	isPublished: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
});

export const comments = mysqlTable("comments", {
	id: int().autoincrement().notNull(),
	videoId: int().notNull(),
	userId: int().notNull(),
	parentCommentId: int(),
	content: text().notNull(),
	isFlagged: tinyint().default(0).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	deletedAt: timestamp({ mode: 'string' }),
},
(table) => [
	index("comments_videoId").on(table.videoId),
	index("comments_userId").on(table.userId),
	index("comments_parentCommentId").on(table.parentCommentId),
]);

export const commentFlags = mysqlTable("commentFlags", {
	id: int().autoincrement().notNull(),
	commentId: int().notNull(),
	flaggedByUserId: int().notNull(),
	flagReason: varchar({ length: 255 }).notNull(),
	flaggedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	resolvedAt: timestamp({ mode: 'string' }),
	resolvedByUserId: int(),
	resolution: varchar({ length: 255 }),
},
(table) => [
	index("commentFlags_commentId").on(table.commentId),
	index("commentFlags_flaggedByUserId").on(table.flaggedByUserId),
]);

export const streamKeys = mysqlTable("streamKeys", {
	id: varchar({ length: 50 }).primaryKey(),
	creatorId: int().notNull(),
	key: varchar({ length: 255 }).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	revoked: tinyint().default(0).notNull(),
	revokedAt: timestamp({ mode: 'string' }),
},
(table) => [
	index("streamKeys_creatorId").on(table.creatorId),
	index("streamKeys_key_unique").on(table.key),
]);

export const liveStreams = mysqlTable("liveStreams", {
	id: varchar({ length: 50 }).primaryKey(),
	creatorId: int().notNull(),
	streamKeyId: varchar({ length: 50 }).notNull(),
	title: varchar({ length: 255 }).notNull(),
	isLive: tinyint().default(0).notNull(),
	startedAt: timestamp({ mode: 'string' }),
	endedAt: timestamp({ mode: 'string' }),
	currentQuality: varchar({ length: 50 }).default('720p'),
	bitrates: text(),
	thumbnailUrl: varchar({ length: 512 }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("liveStreams_creatorId").on(table.creatorId),
	index("liveStreams_streamKeyId").on(table.streamKeyId),
]);

export const subscriptionTiers = mysqlTable("subscriptionTiers", {
	id: varchar({ length: 50 }).primaryKey(),
	creatorId: int().notNull(),
	name: varchar({ length: 255 }).notNull(),
	price: int().notNull(), // in cents
	description: text(),
	benefits: json().$type<string[]>().notNull(),
	isActive: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("subscriptionTiers_creatorId").on(table.creatorId),
]);

export const subscriptions = mysqlTable("subscriptions", {
	id: varchar({ length: 50 }).primaryKey(),
	userId: int().notNull(),
	creatorId: int().notNull(),
	tierId: varchar({ length: 50 }).notNull(),
	startedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	renewalDate: timestamp({ mode: 'string' }).notNull(),
	isActive: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("subscriptions_userId").on(table.userId),
	index("subscriptions_creatorId").on(table.creatorId),
	index("subscriptions_tierId").on(table.tierId),
]);

export const tips = mysqlTable("tips", {
	id: varchar({ length: 50 }).primaryKey(),
	fromUserId: int().notNull(),
	toCreatorId: int().notNull(),
	amount: int().notNull(), // in cents
	message: text(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("tips_fromUserId").on(table.fromUserId),
	index("tips_toCreatorId").on(table.toCreatorId),
]);

export const creatorEarnings = mysqlTable("creatorEarnings", {
	id: varchar({ length: 50 }).primaryKey(),
	creatorId: int().notNull(),
	period: varchar({ length: 7 }).notNull(), // YYYY-MM format
	subscriptionRevenue: int().default(0).notNull(), // in cents
	tipRevenue: int().default(0).notNull(), // in cents
	totalRevenue: int().default(0).notNull(), // in cents
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("creatorEarnings_creatorId").on(table.creatorId),
	index("creatorEarnings_period").on(table.period),
]);

export const cockCoinWallets = mysqlTable("cockCoinWallets", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	balance: int().default(0).notNull(), // in smallest unit (satoshis equivalent)
	totalEarned: int().default(0).notNull(),
	totalSpent: int().default(0).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("cockCoinWallets_userId_unique").on(table.userId),
]);

export const cockCoinTransactions = mysqlTable("cockCoinTransactions", {
	id: int().autoincrement().notNull(),
	fromUserId: int(),
	toUserId: int().notNull(),
	amount: int().notNull(),
	type: varchar({ length: 50 }).notNull(), // 'tip', 'purchase', 'transfer', 'reward'
	description: text(),
	videoId: int(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("cockCoinTransactions_fromUserId").on(table.fromUserId),
	index("cockCoinTransactions_toUserId").on(table.toUserId),
	index("cockCoinTransactions_type").on(table.type),
	index("cockCoinTransactions_createdAt").on(table.createdAt),
]);

export const cockCoinPrices = mysqlTable("cockCoinPrices", {
	id: int().autoincrement().notNull(),
	priceUSD: decimal({ precision: 10, scale: 4 }).notNull(), // price per 1 CockCoin
	priceEUR: decimal({ precision: 10, scale: 4 }).notNull(),
	marketCap: int(),
	volume24h: int(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("cockCoinPrices_createdAt").on(table.createdAt),
]);

export const exclusiveContent = mysqlTable("exclusiveContent", {
	id: int().autoincrement().notNull(),
	videoId: int().notNull(),
	creatorId: int().notNull(),
	tierLevel: int().default(1).notNull(), // 1 = basic exclusive, 2 = premium, 3 = vip
	priceInCockCoin: int().notNull(),
	accessibleBy: text(), // JSON array of user IDs who have access
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("exclusiveContent_videoId_unique").on(table.videoId),
	index("exclusiveContent_creatorId").on(table.creatorId),
	index("exclusiveContent_tierLevel").on(table.tierLevel),
]);

export const cockCoinMarketOrders = mysqlTable("cockCoinMarketOrders", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	orderType: varchar({ length: 10 }).notNull(), // 'buy' or 'sell'
	amount: int().notNull(),
	pricePerCoin: decimal({ precision: 10, scale: 4 }).notNull(),
	status: varchar({ length: 20 }).default('open').notNull(), // 'open', 'filled', 'cancelled'
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	filledAt: timestamp({ mode: 'string' }),
},
(table) => [
	index("cockCoinMarketOrders_userId").on(table.userId),
	index("cockCoinMarketOrders_status").on(table.status),
	index("cockCoinMarketOrders_createdAt").on(table.createdAt),
]);

export const creatorNFTs = mysqlTable("creatorNFTs", {
	id: int().autoincrement().notNull(),
	creatorId: int().notNull(),
	nftType: varchar({ length: 50 }).notNull(), // 'first_edition', 'milestone_100k', etc
	tokenId: varchar({ length: 255 }).notNull(),
	contractAddress: varchar({ length: 255 }),
	metadataUrl: text(),
	imageUrl: text(),
	issuedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("creatorNFTs_creatorId").on(table.creatorId),
	index("creatorNFTs_nftType").on(table.nftType),
	index("creatorNFTs_tokenId_unique").on(table.tokenId),
]);

export const nftMints = mysqlTable("nftMints", {
	id: int().autoincrement().notNull(),
	nftId: int().notNull(),
	creatorId: int().notNull(),
	status: varchar({ length: 20 }).default('pending').notNull(), // 'pending', 'minted', 'failed'
	transactionHash: varchar({ length: 255 }),
	errorMessage: text(),
	mintedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("nftMints_creatorId").on(table.creatorId),
	index("nftMints_status").on(table.status),
	index("nftMints_transactionHash").on(table.transactionHash),
]);

export const contentNFTs = mysqlTable("contentNFTs", {
	id: int().autoincrement().notNull(),
	creatorId: int().notNull(),
	contentId: int().notNull(),
	contentType: varchar({ length: 50 }).notNull(), // 'video', 'short', 'audio', 'photo', 'document'
	tokenId: varchar({ length: 255 }).notNull(),
	contractAddress: varchar({ length: 255 }),
	metadataUrl: text(),
	imageUrl: text(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	priceInCockCoin: int().default(0).notNull(),
	royaltyPercentage: int().default(10).notNull(), // creator royalty on resales
	isForSale: tinyint().default(0).notNull(),
	currentOwner: int().notNull(), // initially creator
	mintedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("contentNFTs_creatorId").on(table.creatorId),
	index("contentNFTs_contentId").on(table.contentId),
	index("contentNFTs_contentType").on(table.contentType),
	index("contentNFTs_tokenId_unique").on(table.tokenId),
	index("contentNFTs_isForSale").on(table.isForSale),
	index("contentNFTs_currentOwner").on(table.currentOwner),
]);

export const nftListings = mysqlTable("nftListings", {
	id: int().autoincrement().notNull(),
	nftId: int().notNull(),
	sellerId: int().notNull(),
	priceInCockCoin: int().notNull(),
	status: varchar({ length: 20 }).default('active').notNull(), // 'active', 'sold', 'cancelled'
	listedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	soldAt: timestamp({ mode: 'string' }),
	soldTo: int(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("nftListings_nftId").on(table.nftId),
	index("nftListings_sellerId").on(table.sellerId),
	index("nftListings_status").on(table.status),
	index("nftListings_priceInCockCoin").on(table.priceInCockCoin),
]);

export const nftOwnership = mysqlTable("nftOwnership", {
	id: int().autoincrement().notNull(),
	nftId: int().notNull(),
	previousOwner: int(),
	newOwner: int().notNull(),
	transactionType: varchar({ length: 50 }).notNull(), // 'mint', 'purchase', 'transfer', 'gift'
	priceInCockCoin: int(),
	transactionHash: varchar({ length: 255 }),
	transferredAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("nftOwnership_nftId").on(table.nftId),
	index("nftOwnership_previousOwner").on(table.previousOwner),
	index("nftOwnership_newOwner").on(table.newOwner),
	index("nftOwnership_transactionType").on(table.transactionType),
]);

export const nftRoyalties = mysqlTable("nftRoyalties", {
	id: int().autoincrement().notNull(),
	nftId: int().notNull(),
	creatorId: int().notNull(),
	buyerId: int().notNull(),
	salePrice: int().notNull(),
	royaltyAmount: int().notNull(),
	royaltyPercentage: int().notNull(),
	status: varchar({ length: 20 }).default('pending').notNull(), // 'pending', 'paid', 'failed'
	paidAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("nftRoyalties_nftId").on(table.nftId),
	index("nftRoyalties_creatorId").on(table.creatorId),
	index("nftRoyalties_buyerId").on(table.buyerId),
	index("nftRoyalties_status").on(table.status),
]);


export const exchangeRates = mysqlTable("exchangeRates", {
	id: int().autoincrement().notNull(),
	currency: varchar({ length: 10 }).notNull(), // 'USD', 'EUR', 'GBP', etc.
	cockCoinPrice: decimal({ precision: 10, scale: 2 }).notNull(), // Price of 1 CockCoin in fiat
	lastUpdated: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("exchangeRates_currency_unique").on(table.currency),
]);

	export const creatorVerifications = mysqlTable("creatorVerifications", {
		id: int().autoincrement().notNull(),
		userId: int().notNull(),
		status: mysqlEnum(['pending','approved','rejected']).default('pending').notNull(),
		idDocumentUrl: text(),
		idDocumentType: varchar({ length: 50 }), // 'passport', 'drivers_license', 'national_id'
		idExpirationDate: timestamp({ mode: 'string' }), // Extracted from ID document (stored as date string)
		verificationNotes: text(),
		rejectionReason: text(),
		verifiedByAdminId: int(),
		submittedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
		reviewedAt: timestamp({ mode: 'string' }),
		faceEmbedding: json(), // Face descriptor vector from face-api.js
		biometricData: json(), // Complete biometric verification data (landmarks, confidence, etc.)
		lastNotificationSent: timestamp({ mode: 'string' }), // Track last expiration notification
		expirationAlertSent: tinyint().default(0).notNull(), // Flag for 30-day warning
		createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
		updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	},
(table) => [
	index("creatorVerifications_userId").on(table.userId),
	index("creatorVerifications_status").on(table.status),
	index("creatorVerifications_submittedAt").on(table.submittedAt),
]);

export const cockCoinPurchases = mysqlTable("cockCoinPurchases", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	amount: int().notNull(), // Amount of CockCoins purchased
	priceInFiat: decimal({ precision: 10, scale: 2 }).notNull(),
	currency: varchar({ length: 10 }).notNull(),
	stripePaymentIntentId: varchar({ length: 255 }).notNull(),
	status: varchar({ length: 20 }).default('pending').notNull(), // 'pending', 'completed', 'failed', 'refunded'
	completedAt: timestamp({ mode: 'string' }),
	refundedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("cockCoinPurchases_userId").on(table.userId),
	index("cockCoinPurchases_status").on(table.status),
	index("cockCoinPurchases_stripePaymentIntentId_unique").on(table.stripePaymentIntentId),
]);




export const collaborationRequests = mysqlTable("collaborationRequests", {
	id: int().autoincrement().notNull(),
	requesterId: int().notNull(),
	recipientId: int().notNull(),
	collaborationType: mysqlEnum(['duet','collab','joint-stream']).notNull(),
	message: text(),
	proposedRevenueSplit: int().default(50).notNull(),
	status: mysqlEnum(['pending','accepted','declined','completed']).default('pending').notNull(),
	sentAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	respondedAt: timestamp({ mode: 'string' }),
	completedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("collaborationRequests_requesterId").on(table.requesterId),
	index("collaborationRequests_recipientId").on(table.recipientId),
	index("collaborationRequests_status").on(table.status),
]);

export const coPerformerAgreements = mysqlTable("coPerformerAgreements", {
	id: int().autoincrement().notNull(),
	collaborationRequestId: int().notNull(),
	performer1Id: int().notNull(),
	performer2Id: int().notNull(),
	collaborationType: mysqlEnum(['duet','collab','joint-stream']).notNull(),
	contentTitle: varchar({ length: 500 }).notNull(),
	contentDescription: text(),
	contentUrl: varchar({ length: 1000 }),
	revenueSplit: int().notNull(),
	performer1Share: int().notNull(),
	performer2Share: int().notNull(),
	totalEarnings: varchar({ length: 50 }).default('0').notNull(),
	performer1Earnings: varchar({ length: 50 }).default('0').notNull(),
	performer2Earnings: varchar({ length: 50 }).default('0').notNull(),
	agreementStatus: mysqlEnum(['draft','pending_signature','signed','completed','disputed']).default('draft').notNull(),
	performer1SignedAt: timestamp({ mode: 'string' }),
	performer2SignedAt: timestamp({ mode: 'string' }),
	performer1SignatureUrl: varchar({ length: 500 }),
	performer2SignatureUrl: varchar({ length: 500 }),
	termsAndConditions: text(),
	paymentTerms: text(),
	disputeReason: text(),
	disputeResolvedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	completedAt: timestamp({ mode: 'string' }),
},
(table) => [
	index("coPerformerAgreements_performer1Id").on(table.performer1Id),
	index("coPerformerAgreements_performer2Id").on(table.performer2Id),
	index("coPerformerAgreements_agreementStatus").on(table.agreementStatus),
	index("coPerformerAgreements_collaborationRequestId").on(table.collaborationRequestId),
]);

export const agreementSignatures = mysqlTable("agreementSignatures", {
	id: int().autoincrement().notNull(),
	agreementId: int().notNull(),
	performerId: int().notNull(),
	signatureUrl: varchar({ length: 500 }).notNull(),
	signatureType: mysqlEnum(['digital','electronic','manual']).default('digital').notNull(),
	signedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	ipAddress: varchar({ length: 50 }),
	userAgent: text(),
	isValid: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("agreementSignatures_agreementId").on(table.agreementId),
	index("agreementSignatures_performerId").on(table.performerId),
]);

export const collaborationEarnings = mysqlTable("collaborationEarnings", {
	id: int().autoincrement().notNull(),
	agreementId: int().notNull(),
	performer1Id: int().notNull(),
	performer2Id: int().notNull(),
	totalViews: int().default(0).notNull(),
	totalEngagement: int().default(0).notNull(),
	totalEarnings: varchar({ length: 50 }).default('0').notNull(),
	performer1Earnings: varchar({ length: 50 }).default('0').notNull(),
	performer2Earnings: varchar({ length: 50 }).notNull(),
	platformFee: varchar({ length: 50 }).default('0').notNull(),
	paymentStatus: mysqlEnum(['pending','processed','failed','disputed']).default('pending').notNull(),
	paidAt: timestamp({ mode: 'string' }),
	paymentMethod: varchar({ length: 50 }),
	transactionId: varchar({ length: 255 }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("collaborationEarnings_agreementId").on(table.agreementId),
	index("collaborationEarnings_performer1Id").on(table.performer1Id),
	index("collaborationEarnings_performer2Id").on(table.performer2Id),
	index("collaborationEarnings_paymentStatus").on(table.paymentStatus),
]);


// PHASE E: Category Metrics & Tracking Tables
export const categoryMetrics = mysqlTable("categoryMetrics", {
	id: int().autoincrement().notNull(),
	categoryId: int().notNull(),
	searchVolume: int().default(0).notNull(),
	viewVolume: int().default(0).notNull(),
	uploadFrequency: int().default(0).notNull(),
	creatorActivityScore: decimal({ precision: 10, scale: 2 }).default('0.00').notNull(),
	trendingScore: decimal({ precision: 10, scale: 2 }).default('0.00').notNull(),
	engagementVelocity: decimal({ precision: 10, scale: 2 }).default('0.00').notNull(),
	lastUpdated: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("categoryMetrics_categoryId_unique").on(table.categoryId),
]);

// Video engagement tracking for ranking
export const videoEngagement = mysqlTable("videoEngagement", {
	id: int().autoincrement().notNull(),
	videoId: int().notNull(),
	likeCount: int().default(0).notNull(),
	favoriteCount: int().default(0).notNull(),
	commentCount: int().default(0).notNull(),
	shareCount: int().default(0).notNull(),
	watchTimeSeconds: int().default(0).notNull(),
	averageWatchPercentage: decimal({ precision: 5, scale: 2 }).default('0.00').notNull(),
	engagementVelocity: decimal({ precision: 10, scale: 2 }).default('0.00').notNull(),
	trendingScore: decimal({ precision: 10, scale: 2 }).default('0.00').notNull(),
	lastUpdated: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("videoEngagement_videoId_unique").on(table.videoId),
]);

// Video metadata enhancements for shorts routing
export const videoProperties = mysqlTable("videoProperties", {
	id: int().autoincrement().notNull(),
	videoId: int().notNull(),
	duration: int().notNull(),
	aspectRatio: varchar({ length: 20 }).notNull(),
	mimeType: varchar({ length: 100 }).notNull(),
	isShort: tinyint().default(0).notNull(),
	isGif: tinyint().default(0).notNull(),
	isVertical: tinyint().default(0).notNull(),
	width: int(),
	height: int(),
	fileSize: int(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("videoProperties_videoId_unique").on(table.videoId),
	index("videoProperties_isShort").on(table.isShort),
	index("videoProperties_isGif").on(table.isGif),
]);

// User engagement history for ranking personalization
export const userEngagementHistory = mysqlTable("userEngagementHistory", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	videoId: int().notNull(),
	eventType: mysqlEnum(['view','like','favorite','comment','share','watch_complete']).notNull(),
	watchTimeSeconds: int().default(0),
	watchPercentage: decimal({ precision: 5, scale: 2 }).default('0.00'),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("userEngagementHistory_userId").on(table.userId),
	index("userEngagementHistory_videoId").on(table.videoId),
	index("userEngagementHistory_eventType").on(table.eventType),
	index("userEngagementHistory_createdAt").on(table.createdAt),
]);

// Creator similarity scores (for recommendation engine)
export const creatorSimilarity = mysqlTable("creatorSimilarity", {
	id: int().autoincrement().notNull(),
	creatorId1: int().notNull(),
	creatorId2: int().notNull(),
	similarityScore: decimal({ precision: 10, scale: 2 }).default('0.00').notNull(),
	sharedFollowers: int().default(0).notNull(),
	sharedCategories: int().default(0).notNull(),
	lastUpdated: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("creatorSimilarity_creatorId1").on(table.creatorId1),
	index("creatorSimilarity_creatorId2").on(table.creatorId2),
]);

// Content similarity scores (for recommendation engine)
export const contentSimilarity = mysqlTable("contentSimilarity", {
	id: int().autoincrement().notNull(),
	videoId1: int().notNull(),
	videoId2: int().notNull(),
	similarityScore: decimal({ precision: 10, scale: 2 }).default('0.00').notNull(),
	sharedTags: int().default(0).notNull(),
	sharedCategory: tinyint().default(0).notNull(),
	lastUpdated: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("contentSimilarity_videoId1").on(table.videoId1),
	index("contentSimilarity_videoId2").on(table.videoId2),
]);

// Global traffic tracking for platform-wide scoring
export const globalTrafficMetrics = mysqlTable("globalTrafficMetrics", {
	id: int().autoincrement().notNull(),
	date: varchar({ length: 10 }).notNull(),
	totalViews: int().default(0).notNull(),
	totalEngagements: int().default(0).notNull(),
	totalUniqueUsers: int().default(0).notNull(),
	peakHour: int().default(0).notNull(),
	averageSessionDuration: int().default(0).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("globalTrafficMetrics_date_unique").on(table.date),
]);

// Featured content curation
export const featuredContent = mysqlTable("featuredContent", {
	id: int().autoincrement().notNull(),
	videoId: int().notNull(),
	curatedBy: int(),
	reason: varchar({ length: 255 }).notNull(),
	startDate: timestamp({ mode: 'string' }).notNull(),
	endDate: timestamp({ mode: 'string' }).notNull(),
	displayOrder: int().default(0).notNull(),
	isActive: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("featuredContent_videoId").on(table.videoId),
	index("featuredContent_isActive").on(table.isActive),
	index("featuredContent_startDate").on(table.startDate),
]);


// Email verification tokens
export const emailVerifications = mysqlTable("emailVerifications", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	email: varchar({ length: 255 }).notNull(),
	token: varchar({ length: 255 }).notNull(),
	verified: tinyint().default(0).notNull(),
	verifiedAt: timestamp({ mode: 'string' }),
	expiresAt: timestamp({ mode: 'string' }).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("emailVerifications_userId").on(table.userId),
	index("emailVerifications_token_unique").on(table.token),
	index("emailVerifications_email").on(table.email),
]);


// Verification Queue for async processing
export const verificationQueue = mysqlTable("verificationQueue", {
	id: varchar({ length: 100 }).notNull().primaryKey(),
	userId: int().notNull(),
	verificationId: varchar({ length: 100 }).notNull(),
	priority: varchar({ length: 20 }).default('normal').notNull(), // urgent, normal, low
	status: varchar({ length: 20 }).default('pending').notNull(), // pending, processing, completed, failed, retry
	retryCount: int().default(0).notNull(),
	maxRetries: int().default(3).notNull(),
	error: text(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	startedAt: timestamp({ mode: 'string' }),
	completedAt: timestamp({ mode: 'string' }),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("verificationQueue_userId").on(table.userId),
	index("verificationQueue_status").on(table.status),
	index("verificationQueue_priority").on(table.priority),
	index("verificationQueue_createdAt").on(table.createdAt),
]);


// ============================================================================
// LIVE STREAMING TABLES - Phase F
// ============================================================================

// Live chat messages for streams
export const liveChat = mysqlTable("liveChat", {
	id: int().autoincrement().notNull(),
	streamId: varchar({ length: 50 }).notNull(),
	userId: int().notNull(),
	message: text().notNull(),
	isPrivate: tinyint().default(0).notNull(), // 1 = private session only
	isPeeker: tinyint().default(0).notNull(), // 1 = peeking into private session
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("liveChat_streamId").on(table.streamId),
	index("liveChat_userId").on(table.userId),
	index("liveChat_createdAt").on(table.createdAt),
	index("liveChat_streamId_createdAt").on(table.streamId, table.createdAt),
]);

// Device control commands for interactive toys
export const deviceControl = mysqlTable("deviceControl", {
	id: int().autoincrement().notNull(),
	streamId: varchar({ length: 50 }).notNull(),
	userId: int().notNull(),
	deviceType: mysqlEnum(['lovense','wevibe','other']).notNull(),
	command: varchar({ length: 255 }).notNull(), // e.g., "vibrate", "pulse", "pattern"
	intensity: int(), // 0-100
	duration: int(), // milliseconds
	pattern: varchar({ length: 255 }), // custom pattern name
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("deviceControl_streamId").on(table.streamId),
	index("deviceControl_userId").on(table.userId),
	index("deviceControl_createdAt").on(table.createdAt),
]);

// Stream sessions - tracks private mode and peek access
export const streamSessions = mysqlTable("streamSessions", {
	id: int().autoincrement().notNull(),
	streamId: varchar({ length: 50 }).notNull(),
	isPrivate: tinyint().default(0).notNull(),
	privateUserId: int(), // user in private session (if isPrivate = 1)
	peekerUserIds: text(), // JSON array of user IDs peeking
	peekStartedAt: timestamp({ mode: 'string' }),
	peekDurationSeconds: int().default(60).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("streamSessions_streamId_unique").on(table.streamId),
	index("streamSessions_isPrivate").on(table.isPrivate),
]);

// Creator quality tiers - tracks watch hours and quality limits
export const creatorQualityTiers = mysqlTable("creatorQualityTiers", {
	id: int().autoincrement().notNull(),
	creatorId: int().notNull(),
	totalWatchHours: int().default(0).notNull(),
	currentQualityTier: mysqlEnum(['480p','720p','1080p','4k']).default('480p').notNull(),
	qualityUnlockedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("creatorQualityTiers_creatorId_unique").on(table.creatorId),
]);

// Active stream viewers - tracks who's watching each stream
export const streamViewers = mysqlTable("streamViewers", {
	id: int().autoincrement().notNull(),
	streamId: varchar({ length: 50 }).notNull(),
	userId: int().notNull(),
	joinedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	leftAt: timestamp({ mode: 'string' }),
	watchTimeSeconds: int().default(0).notNull(),
},
(table) => [
	index("streamViewers_streamId").on(table.streamId),
	index("streamViewers_userId").on(table.userId),
	index("streamViewers_streamId_userId_unique").on(table.streamId, table.userId),
]);

// Stream metrics - tracks quality, bitrate, latency
export const streamMetrics = mysqlTable("streamMetrics", {
	id: int().autoincrement().notNull(),
	streamId: varchar({ length: 50 }).notNull(),
	timestamp: timestamp({ mode: 'string' }).defaultNow().notNull(),
	currentQuality: varchar({ length: 50 }).notNull(), // 480p, 720p, 1080p, 4k
	bitrate: int().notNull(), // kbps
	latency: int().notNull(), // milliseconds
	fps: int().notNull(),
	activeViewers: int().notNull(),
	cpuUsage: decimal({ precision: 5, scale: 2 }), // percentage
	bandwidthUsage: int(), // kbps
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("streamMetrics_streamId").on(table.streamId),
	index("streamMetrics_timestamp").on(table.timestamp),
	index("streamMetrics_streamId_timestamp").on(table.streamId, table.timestamp),
]);

// Creator connected devices - tracks Bluetooth devices per creator
export const creatorDevices = mysqlTable("creatorDevices", {
	id: int().autoincrement().notNull(),
	creatorId: int().notNull(),
	deviceType: mysqlEnum(['lovense','wevibe','other']).notNull(),
	deviceId: varchar({ length: 255 }).notNull(),
	deviceName: varchar({ length: 255 }).notNull(),
	isConnected: tinyint().default(1).notNull(),
	lastConnectedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	disconnectedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("creatorDevices_creatorId").on(table.creatorId),
	index("creatorDevices_isConnected").on(table.isConnected),
]);

// Stream tips - tracks tipping during live streams
export const streamTips = mysqlTable("streamTips", {
	id: int().autoincrement().notNull(),
	streamId: varchar({ length: 50 }).notNull(),
	fromUserId: int().notNull(),
	toCreatorId: int().notNull(),
	amount: int().notNull(), // in cents (Cock Coins)
	message: text(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
},
(table) => [
	index("streamTips_streamId").on(table.streamId),
	index("streamTips_fromUserId").on(table.fromUserId),
	index("streamTips_toCreatorId").on(table.toCreatorId),
	index("streamTips_createdAt").on(table.createdAt),
]);


// Content moderation queue - tracks content awaiting review
export const contentModerationQueue = mysqlTable("contentModerationQueue", {
	id: int().autoincrement().notNull(),
	videoId: int().notNull(),
	uploadedBy: int().notNull(),
	contentType: varchar({ length: 50 }).notNull(), // 'video', 'short', 'gif'
	status: varchar({ length: 50 }).notNull().default('pending'), // 'pending', 'approved', 'rejected', 'flagged'
	reason: text(), // reason for rejection or flagging
	submittedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	reviewedAt: timestamp({ mode: 'string' }),
	reviewedBy: int(), // admin who reviewed
	reviewNotes: text(), // admin notes
},
(table) => [
	index("contentModerationQueue_videoId").on(table.videoId),
	index("contentModerationQueue_uploadedBy").on(table.uploadedBy),
	index("contentModerationQueue_status").on(table.status),
	index("contentModerationQueue_reviewedBy").on(table.reviewedBy),
	index("contentModerationQueue_submittedAt").on(table.submittedAt),
]);


// Search Analytics Tables
export const searchAnalytics = mysqlTable("searchAnalytics", {
	id: int().autoincrement().notNull(),
	creatorId: int().notNull(),
	videoId: int().notNull(),
	searchTerm: varchar({ length: 255 }).notNull(),
	eventType: mysqlEnum(['impression', 'click']).notNull(),
	position: int(), // position in search results for impressions
	timestamp: timestamp({ mode: 'string' }).defaultNow().notNull(),
	sessionId: varchar({ length: 100 }), // track user session
	userId: int(), // user who clicked/saw result
},
(table) => [
	index("searchAnalytics_creatorId").on(table.creatorId),
	index("searchAnalytics_videoId").on(table.videoId),
	index("searchAnalytics_searchTerm").on(table.searchTerm),
	index("searchAnalytics_timestamp").on(table.timestamp),
	index("searchAnalytics_creatorId_timestamp").on(table.creatorId, table.timestamp),
]);

export const searchTermMetrics = mysqlTable("searchTermMetrics", {
	id: int().autoincrement().notNull(),
	creatorId: int().notNull(),
	searchTerm: varchar({ length: 255 }).notNull(),
	totalImpressions: int().default(0).notNull(),
	totalClicks: int().default(0).notNull(),
	ctr: decimal({ precision: 5, scale: 2 }).default('0.00').notNull(), // click-through rate percentage
	avgPosition: decimal({ precision: 5, scale: 2 }).default('0.00').notNull(), // average position in results
	uniqueUsers: int().default(0).notNull(),
	topVideoId: int(), // video that got most clicks for this term
	lastUpdated: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("searchTermMetrics_creatorId").on(table.creatorId),
	index("searchTermMetrics_searchTerm").on(table.searchTerm),
	index("searchTermMetrics_creatorId_searchTerm").on(table.creatorId, table.searchTerm),
	index("searchTermMetrics_totalClicks").on(table.totalClicks),
]);

export const searchTermTrends = mysqlTable("searchTermTrends", {
	id: int().autoincrement().notNull(),
	creatorId: int().notNull(),
	searchTerm: varchar({ length: 255 }).notNull(),
	date: varchar({ length: 10 }).notNull(), // YYYY-MM-DD format
	impressions: int().default(0).notNull(),
	clicks: int().default(0).notNull(),
	ctr: decimal({ precision: 5, scale: 2 }).default('0.00').notNull(),
	uniqueUsers: int().default(0).notNull(),
},
(table) => [
	index("searchTermTrends_creatorId").on(table.creatorId),
	index("searchTermTrends_searchTerm").on(table.searchTerm),
	index("searchTermTrends_date").on(table.date),
	index("searchTermTrends_creatorId_date").on(table.creatorId, table.date),
]);

export const searchPerformanceDaily = mysqlTable("searchPerformanceDaily", {
	id: int().autoincrement().notNull(),
	creatorId: int().notNull(),
	date: varchar({ length: 10 }).notNull(), // YYYY-MM-DD format
	totalImpressions: int().default(0).notNull(),
	totalClicks: int().default(0).notNull(),
	ctr: decimal({ precision: 5, scale: 2 }).default('0.00').notNull(),
	uniqueSearchTerms: int().default(0).notNull(),
	uniqueUsers: int().default(0).notNull(),
	topSearchTerm: varchar({ length: 255 }),
},
(table) => [
	index("searchPerformanceDaily_creatorId").on(table.creatorId),
	index("searchPerformanceDaily_date").on(table.date),
	index("searchPerformanceDaily_creatorId_date").on(table.creatorId, table.date),
]);


// Credential Persistence Tables
export const credentialStore = mysqlTable("credentialStore", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	credentialType: mysqlEnum(['oauth_token', 'wallet_key', 'api_key', 'refresh_token']).notNull(),
	provider: varchar({ length: 100 }).notNull(), // 'google', 'github', 'metamask', 'stripe', etc.
	encryptedValue: longtext().notNull(), // encrypted credential data
	encryptionAlgorithm: varchar({ length: 50 }).default('aes-256-gcm').notNull(),
	expiresAt: timestamp({ mode: 'string' }), // for tokens with expiry
	lastUsedAt: timestamp({ mode: 'string' }),
	isActive: tinyint().default(1).notNull(),
	metadata: json(), // additional data like scopes, permissions, etc.
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("credentialStore_userId").on(table.userId),
	index("credentialStore_provider").on(table.provider),
	index("credentialStore_userId_provider").on(table.userId, table.provider),
	index("credentialStore_expiresAt").on(table.expiresAt),
]);

export const oauthSessions = mysqlTable("oauthSessions", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	provider: varchar({ length: 100 }).notNull(), // 'google', 'github', etc.
	accessToken: text().notNull(),
	refreshToken: text(),
	tokenType: varchar({ length: 50 }).default('Bearer').notNull(),
	expiresIn: int(), // seconds until expiry
	expiresAt: timestamp({ mode: 'string' }).notNull(),
	scope: text(), // space-separated scopes
	idToken: text(), // for OIDC providers
	isActive: tinyint().default(1).notNull(),
	lastRefreshedAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("oauthSessions_userId").on(table.userId),
	index("oauthSessions_provider").on(table.provider),
	index("oauthSessions_userId_provider").on(table.userId, table.provider),
	index("oauthSessions_expiresAt").on(table.expiresAt),
]);

export const connectedWallets = mysqlTable("connectedWallets", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	walletAddress: varchar({ length: 255 }).notNull(),
	chain: mysqlEnum(['ethereum', 'polygon', 'solana', 'arbitrum', 'optimism', 'base']).notNull(),
	walletType: mysqlEnum(['metamask', 'walletconnect', 'coinbase', 'phantom', 'ledger']).notNull(),
	displayName: varchar({ length: 100 }),
	balance: varchar({ length: 100 }).default('0').notNull(),
	isVerified: tinyint().default(0).notNull(),
	verificationSignature: text(), // signed message for verification
	isPrimary: tinyint().default(0).notNull(),
	connectedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	disconnectedAt: timestamp({ mode: 'string' }),
	isActive: tinyint().default(1).notNull(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("connectedWallets_userId").on(table.userId),
	index("connectedWallets_walletAddress").on(table.walletAddress),
	index("connectedWallets_userId_chain").on(table.userId, table.chain),
	index("connectedWallets_isPrimary").on(table.isPrimary),
]);

export const creatorProfileSettings = mysqlTable("creatorProfileSettings", {
	id: int().autoincrement().notNull(),
	userId: int().notNull(),
	bio: text(),
	website: varchar({ length: 500 }),
	socialLinks: json(), // { twitter, instagram, youtube, tiktok, etc. }
	profileVisibility: mysqlEnum(['public', 'private', 'followers_only']).default('public').notNull(),
	allowMessaging: tinyint().default(1).notNull(),
	allowTips: tinyint().default(1).notNull(),
	allowSubscriptions: tinyint().default(1).notNull(),
	twoFactorEnabled: tinyint().default(0).notNull(),
	notificationPreferences: json(), // notification settings
	payoutMethod: mysqlEnum(['stripe', 'paypal', 'bank_transfer', 'crypto']),
	payoutEmail: varchar({ length: 320 }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
(table) => [
	index("creatorProfileSettings_userId").on(table.userId),
]);
