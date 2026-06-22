/**
 * Record a tip from user to creator
 */
export async function recordTip(
  userId: string,
  creatorId: string,
  amount: number,
  message?: string
) {
  return {
    id: `tip-${Date.now()}`,
    fromUserId: userId,
    toCreatorId: creatorId,
    amount,
    message: message || null,
    createdAt: new Date(),
  };
}
