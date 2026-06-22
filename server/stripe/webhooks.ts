import Stripe from "stripe";
import type { Stripe as StripeType } from "stripe";
import { applySubscriptionRenewal } from "./renewal";
import { recordTip } from "./tips";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "test_secret";

export async function handleStripeWebhook(body: string, signature: string) {
  if (!stripe) {
    throw new Error("Stripe not configured");
  }

  let event: StripeType.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    throw new Error(`Webhook signature verification failed: ${err}`);
  }

  switch (event.type) {
    case "customer.subscription.updated":
      const subscription = event.data.object as StripeType.Subscription;
      if (subscription.status === "active") {
        const userId = subscription.metadata.userId;
        const tierId = subscription.metadata.tierId;
        await applySubscriptionRenewal(userId, tierId);
      }
      break;

    case "customer.subscription.deleted":
      const deletedSub = event.data.object as StripeType.Subscription;
      const userId = deletedSub.metadata.userId;
      // Mark subscription as inactive in database
      break;

    case "invoice.payment_succeeded":
      const invoice = event.data.object as StripeType.Invoice;
      // Handle successful payment
      break;

    case "invoice.payment_failed":
      const failedInvoice = event.data.object as StripeType.Invoice;
      // Handle failed payment
      break;

    case "charge.succeeded":
      const charge = event.data.object as StripeType.Charge;
      if (charge.metadata.type === "tip") {
        await recordTip(
          charge.metadata.fromUserId,
          charge.metadata.toCreatorId,
          charge.amount,
          charge.metadata.message
        );
      }
      break;

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  return { received: true };
}
