/**
 * Stripe Payment Integration
 * Handles CockCoin purchases and creator payouts
 */

export interface CockCoinPackage {
  id: string;
  amount: number;
  price: number;
  bonus: number;
  popular?: boolean;
}

export interface PaymentIntent {
  clientSecret: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'succeeded' | 'processing';
}

export interface Transaction {
  id: string;
  type: 'purchase' | 'tip' | 'subscription' | 'payout';
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  timestamp: number;
  description: string;
}

export interface CreatorPayout {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  bankAccount: string;
  requestedAt: number;
  completedAt?: number;
}

class StripeIntegration {
  private apiKey: string;
  private publishableKey: string;
  private baseUrl: string;

  constructor(publishableKey: string, baseUrl: string = '/api') {
    this.publishableKey = publishableKey;
    this.baseUrl = baseUrl;
    this.apiKey = '';
  }

  /**
   * Get available CockCoin packages
   */
  async getCockCoinPackages(): Promise<CockCoinPackage[]> {
    return [
      {
        id: 'starter',
        amount: 100,
        price: 4.99,
        bonus: 10,
      },
      {
        id: 'popular',
        amount: 500,
        price: 19.99,
        bonus: 100,
        popular: true,
      },
      {
        id: 'pro',
        amount: 1000,
        price: 34.99,
        bonus: 250,
      },
      {
        id: 'elite',
        amount: 5000,
        price: 149.99,
        bonus: 1500,
      },
    ];
  }

  /**
   * Create payment intent for CockCoin purchase
   */
  async createCockCoinPaymentIntent(
    packageId: string,
    userId: string
  ): Promise<PaymentIntent> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/cockcoin/intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          packageId,
          userId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment intent');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  }

  /**
   * Confirm payment
   */
  async confirmPayment(clientSecret: string, paymentMethodId: string): Promise<Transaction> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientSecret,
          paymentMethodId,
        }),
      });

      if (!response.ok) {
        throw new Error('Payment confirmation failed');
      }

      return await response.json();
    } catch (error) {
      console.error('Error confirming payment:', error);
      throw error;
    }
  }

  /**
   * Send tip to creator
   */
  async sendTip(creatorId: string, amount: number, message?: string): Promise<Transaction> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/tip`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          creatorId,
          amount,
          message,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send tip');
      }

      return await response.json();
    } catch (error) {
      console.error('Error sending tip:', error);
      throw error;
    }
  }

  /**
   * Get user transaction history
   */
  async getTransactionHistory(userId: string, limit: number = 20): Promise<Transaction[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/payments/transactions?userId=${userId}&limit=${limit}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch transactions');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  }

  /**
   * Get user wallet balance
   */
  async getWalletBalance(userId: string): Promise<{ cockCoins: number; usd: number }> {
    try {
      const response = await fetch(`${this.baseUrl}/wallet/balance?userId=${userId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch wallet balance');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching wallet balance:', error);
      throw error;
    }
  }

  /**
   * Request creator payout
   */
  async requestPayout(
    creatorId: string,
    amount: number,
    bankAccountId: string
  ): Promise<CreatorPayout> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/payout/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          creatorId,
          amount,
          bankAccountId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to request payout');
      }

      return await response.json();
    } catch (error) {
      console.error('Error requesting payout:', error);
      throw error;
    }
  }

  /**
   * Get creator payout history
   */
  async getPayoutHistory(creatorId: string): Promise<CreatorPayout[]> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/payout/history?creatorId=${creatorId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch payout history');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching payout history:', error);
      throw error;
    }
  }

  /**
   * Add bank account for payouts
   */
  async addBankAccount(
    creatorId: string,
    accountNumber: string,
    routingNumber: string,
    accountHolderName: string
  ): Promise<{ bankAccountId: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/bank-account/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          creatorId,
          accountNumber,
          routingNumber,
          accountHolderName,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add bank account');
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding bank account:', error);
      throw error;
    }
  }

  /**
   * Get subscription tiers for creator
   */
  async getSubscriptionTiers(creatorId: string): Promise<any[]> {
    try {
      const response = await fetch(`${this.baseUrl}/subscriptions/tiers?creatorId=${creatorId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch subscription tiers');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching subscription tiers:', error);
      throw error;
    }
  }

  /**
   * Subscribe to creator tier
   */
  async subscribeToTier(creatorId: string, tierId: string): Promise<Transaction> {
    try {
      const response = await fetch(`${this.baseUrl}/subscriptions/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          creatorId,
          tierId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to subscribe');
      }

      return await response.json();
    } catch (error) {
      console.error('Error subscribing:', error);
      throw error;
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId: string): Promise<{ success: boolean }> {
    try {
      const response = await fetch(`${this.baseUrl}/subscriptions/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to cancel subscription');
      }

      return await response.json();
    } catch (error) {
      console.error('Error canceling subscription:', error);
      throw error;
    }
  }

  /**
   * Get creator earnings dashboard
   */
  async getEarningsDashboard(creatorId: string): Promise<{
    totalEarnings: number;
    monthlyEarnings: number;
    pendingPayout: number;
    subscribers: number;
    tips: number;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/earnings?creatorId=${creatorId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch earnings');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching earnings:', error);
      throw error;
    }
  }

  /**
   * Refund transaction
   */
  async refundTransaction(transactionId: string, reason: string): Promise<Transaction> {
    try {
      const response = await fetch(`${this.baseUrl}/payments/refund`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transactionId,
          reason,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to refund transaction');
      }

      return await response.json();
    } catch (error) {
      console.error('Error refunding transaction:', error);
      throw error;
    }
  }
}

// Singleton instance
let stripeInstance: StripeIntegration | null = null;

export function initializeStripe(publishableKey: string): StripeIntegration {
  if (!stripeInstance) {
    stripeInstance = new StripeIntegration(publishableKey);
  }
  return stripeInstance;
}

export function getStripeInstance(): StripeIntegration {
  if (!stripeInstance) {
    throw new Error('Stripe not initialized. Call initializeStripe first.');
  }
  return stripeInstance;
}
