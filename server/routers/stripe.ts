import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";

export const stripeRouter = router({
  getStripePortalUrl: protectedProcedure.query(async ({ ctx }) => {
    // Placeholder for Stripe portal URL creation
    return {
      url: `https://billing.stripe.com/p/login/test_${ctx.user.id}`,
    };
  }),

  getStripeCheckoutUrl: protectedProcedure
    .input(
      z.object({
        tierId: z.string(),
        price: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Placeholder for Stripe checkout session creation
      return {
        url: `https://checkout.stripe.com/pay/test_${ctx.user.id}_${input.tierId}`,
        sessionId: `session_${Date.now()}`,
      };
    }),
});
