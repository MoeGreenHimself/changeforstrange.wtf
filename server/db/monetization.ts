// Simple ID generation helper
function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

/**
 * Create a subscription tier
 */
export async function createSubscriptionTier(
  creatorId: number,
  name: string,
  price: number,
  description: string,
  benefits: string[]
) {
  return {
    id: generateId(),
    creatorId,
    name,
    price,
    description,
    benefits,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Update a subscription tier
 */
export async function updateSubscriptionTier(
  tierId: string,
  creatorId: number,
  updates: { name?: string; price?: number; description?: string; benefits?: string[] }
) {
  return {
    id: tierId,
    creatorId,
    ...updates,
    updatedAt: new Date(),
  };
}

/**
 * Deactivate a subscription tier
 */
export async function deactivateSubscriptionTier(tierId: string) {
  return {
    id: tierId,
    isActive: false,
    updatedAt: new Date(),
  };
}

/**
 * Create a subscription
 */
export async function createSubscription(
  userId: number,
  creatorId: number,
  tierId: string,
  price: number
) {
  const startedAt = new Date();
  const renewalDate = new Date(startedAt.getTime() + 30 * 24 * 60 * 60 * 1000); // +30 days

  return {
    id: generateId(),
    userId,
    creatorId,
    tierId,
    startedAt,
    renewalDate,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Cancel a subscription
 */
export async function cancelSubscription(subscriptionId: string) {
  return {
    id: subscriptionId,
    isActive: false,
    updatedAt: new Date(),
  };
}

/**
 * Send a tip
 */
export async function sendTip(
  fromUserId: number,
  toCreatorId: number,
  amount: number,
  message?: string
) {
  return {
    id: generateId(),
    fromUserId,
    toCreatorId,
    amount,
    message: message || null,
    createdAt: new Date(),
  };
}

/**
 * Get tips for a creator with pagination
 */
export async function getTipsForCreator(
  creatorId: number,
  limit: number = 20,
  offset: number = 0
) {
  // Placeholder - will be populated with actual DB queries
  return [
    {
      id: "tip1",
      fromUserId: 1,
      toCreatorId: creatorId,
      amount: 500,
      message: "Great content!",
      createdAt: new Date(),
    },
  ];
}

/**
 * Calculate monthly revenue for a creator
 */
export async function calculateMonthlyRevenue(
  creatorId: number,
  period: string // YYYY-MM format
) {
  // Placeholder - will be populated with actual DB queries
  const subscriptionRevenue = 0;
  const tipRevenue = 0;
  const totalRevenue = subscriptionRevenue + tipRevenue;

  return {
    id: `earnings-${creatorId}-${period}`,
    creatorId,
    period,
    subscriptionRevenue,
    tipRevenue,
    totalRevenue,
    updatedAt: new Date(),
  };
}

/**
 * Get creator earnings dashboard
 */
export async function getCreatorDashboard(creatorId: number) {
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const previousMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 7);

  const currentEarnings = await calculateMonthlyRevenue(creatorId, currentMonth);
  const previousEarnings = await calculateMonthlyRevenue(creatorId, previousMonth);

  const monthlyRevenueTotals = [
    { period: previousMonth, total: previousEarnings.totalRevenue },
    { period: currentMonth, total: currentEarnings.totalRevenue },
  ];

  const topSubscribers = [
    { userId: 1, tier: "Premium", startedAt: new Date(), amount: 999 },
  ];

  const recentTips = await getTipsForCreator(creatorId, 5, 0);

  const growth = (
    ((currentEarnings.totalRevenue - previousEarnings.totalRevenue) /
      (previousEarnings.totalRevenue || 1)) *
    100
  ).toFixed(2);

  return {
    currentMonth,
    monthlyRevenueTotals,
    currentMonthRevenue: currentEarnings.totalRevenue,
    subscriptionRevenue: currentEarnings.subscriptionRevenue,
    tipRevenue: currentEarnings.tipRevenue,
    topSubscribers,
    recentTips,
    growthPercentage: parseFloat(growth),
  };
}

/**
 * Get active subscriptions for a creator
 */
export async function getActiveSubscribersForCreator(creatorId: number) {
  // Placeholder - will be populated with actual DB queries
  return [
    {
      id: "sub1",
      userId: 1,
      tierId: "tier1",
      startedAt: new Date(),
      renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  ];
}

/**
 * Get user's active subscriptions
 */
export async function getUserSubscriptions(userId: number) {
  // Placeholder - will be populated with actual DB queries
  return [
    {
      id: "sub1",
      creatorId: 1,
      tierId: "tier1",
      startedAt: new Date(),
      renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  ];
}
