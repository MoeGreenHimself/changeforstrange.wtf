import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Zap } from "lucide-react";

// Tiered pricing with volume discounts
const COCKCOIN_TIERS = [
  { coins: 100, price: 9.99, discount: 0, popular: false },
  { coins: 500, price: 44.99, discount: 10, popular: false },
  { coins: 1000, price: 79.99, discount: 20, popular: true },
  { coins: 2500, price: 179.99, discount: 28, popular: false },
  { coins: 5000, price: 329.99, discount: 34, popular: false },
  { coins: 10000, price: 599.99, discount: 40, popular: false },
];

export default function BuyCockCoin() {
  const [selectedTier, setSelectedTier] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePurchase = async (tier: typeof COCKCOIN_TIERS[0]) => {
    setSelectedTier(tier.coins);
    setIsProcessing(true);
    
    // Simulate Stripe payment processing
    setTimeout(() => {
      alert(`Processing purchase of ${tier.coins} CockCoins for $${tier.price}`);
      setIsProcessing(false);
    }, 2000);
  };

  const calculateSavings = (tier: typeof COCKCOIN_TIERS[0]) => {
    const basePrice = COCKCOIN_TIERS[0].price / COCKCOIN_TIERS[0].coins;
    const tierPrice = tier.price / tier.coins;
    const savings = ((basePrice - tierPrice) / basePrice * 100).toFixed(0);
    return savings;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        {/* CockCoin Visual */}
        <div className="flex justify-center mb-12">
          <div className="w-48 h-48 rounded-full border-4 border-primary/30 p-2 bg-gradient-to-br from-primary/10 to-transparent flex items-center justify-center shadow-2xl">
            <img 
              src="https://private-us-east-1.manuscdn.com/sessionFile/y0skcF38t4revM5Mi0LNzy/sandbox/uDLjRhERhwHI7mP3tMVlBj-img-1_1770194743000_na1fn_Y29ja2NvaW4taXNvbGF0ZWQ.png?x-oss-process=image/resize,w_1920,h_1920/format,webp/quality,q_80&Expires=1798761600&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly9wcml2YXRlLXVzLWVhc3QtMS5tYW51c2Nkbi5jb20vc2Vzc2lvbkZpbGUveTBza2NGMzh0NHJldk01TWkwTE56eS9zYW5kYm94L3VETGpSaEVSaHdISTdtUDN0TVZsQmotaW1nLTFfMTc3MDE5NDc0MzAwMF9uYTFmbl9ZMjlqYTJOdmFXNHRhWE52YkdGMFpXUS5wbmc~eC1vc3MtcHJvY2Vzcz1pbWFnZS9yZXNpemUsd18xOTIwLGhfMTkyMC9mb3JtYXQsd2VicC9xdWFsaXR5LHFfODAiLCJDb25kaXRpb24iOnsiRGF0ZUxlc3NUaGFuIjp7IkFXUzpFcG9jaFRpbWUiOjE3OTg3NjE2MDB9fX1dfQ__&Key-Pair-Id=K2HSFNDJXOU9YS&Signature=msZr1LXDfqQLlDJW08KmLobTJ0w9JIRBE2uwRKrNW2mMDVjniBaWko49ep~x-nLeL3AmqTNJf8OEX-dFBbX7diPyMYom74O0q9KD28QfkCX-Lz~HfMQT-ugFY6GghheiTYtAxoDsTFbbVpT8XmObbc9Y2hdk3VUuaT~TeRKoPWOBYvkS893cwB8mYKEsaOcr9gyNkEG2LW8saUihtxOcTQDHGXiQhJqQ2Qw4XxTXMJ5-OG6oKrDtqv~f6XdT77HzT8WsARedEso7Mjpn7DRjG3reThBprAV1ikg7DemlelTaN1sCBQDwnEddjJO09LQ21ykMvI1vHQFEYA3IdHpUmA__" 
              alt="CockCoin" 
              className="w-full h-full object-contain drop-shadow-[0_0_30px_rgba(212,175,55,0.8)]"
            />
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/20 p-4 rounded-full">
              <Zap className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-serif font-bold text-primary mb-2">Buy CockCoins</h1>
          <p className="text-lg text-primary/80 font-semibold mb-4">The Official Currency of Change for Strange</p>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Purchase CockCoins to unlock premium features, exclusive content, tips creators, and more. 
            Buy more coins and save with our volume discount tiers!
          </p>
        </div>

        {/* Pricing Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {COCKCOIN_TIERS.map((tier) => (
            <Card
              key={tier.coins}
              className={`relative border-2 transition-all ${
                tier.popular
                  ? "border-primary bg-primary/5 scale-105 shadow-lg"
                  : "border-primary/20 hover:border-primary/50"
              } p-6 cursor-pointer`}
              onClick={() => handlePurchase(tier)}
            >
              {/* Popular Badge */}
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-black px-3 py-1 rounded-full text-xs font-bold">
                    BEST VALUE
                  </span>
                </div>
              )}

              {/* Tier Content */}
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-primary mb-2">{tier.coins}</div>
                <p className="text-muted-foreground">CockCoins</p>
              </div>

              {/* Price */}
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-foreground mb-1">${tier.price}</div>
                <p className="text-sm text-muted-foreground">
                  ${(tier.price / tier.coins).toFixed(4)} per coin
                </p>
              </div>

              {/* Discount Badge */}
              {tier.discount > 0 && (
                <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-3 mb-6 text-center">
                  <p className="text-sm font-semibold text-green-400">
                    Save {tier.discount}% vs starter pack
                  </p>
                </div>
              )}

              {/* Features */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">Instant delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">Never expires</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground">Use anywhere on site</span>
                </div>
              </div>

              {/* Purchase Button */}
              <Button
                onClick={() => handlePurchase(tier)}
                disabled={isProcessing && selectedTier === tier.coins}
                className={`w-full ${
                  tier.popular
                    ? "bg-primary text-black hover:bg-primary/90"
                    : "bg-secondary text-foreground hover:bg-secondary/80"
                }`}
              >
                {isProcessing && selectedTier === tier.coins ? "Processing..." : "Buy Now"}
              </Button>
            </Card>
          ))}
        </div>

        {/* Info Section */}
        <Card className="bg-secondary/50 border-primary/20 p-8">
          <h2 className="text-2xl font-bold text-foreground mb-6">How CockCoins Work</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="bg-primary/20 p-3 rounded-lg w-fit mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-bold text-foreground mb-2">Purchase</h3>
              <p className="text-sm text-muted-foreground">
                Choose a tier and complete your purchase securely with Stripe.
              </p>
            </div>
            <div>
              <div className="bg-primary/20 p-3 rounded-lg w-fit mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-bold text-foreground mb-2">Use</h3>
              <p className="text-sm text-muted-foreground">
                Spend coins on premium content, tips, merchandise, and exclusive features.
              </p>
            </div>
            <div>
              <div className="bg-primary/20 p-3 rounded-lg w-fit mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-bold text-foreground mb-2">Earn</h3>
              <p className="text-sm text-muted-foreground">
                Creators earn CockCoins from tips and can withdraw or spend them.
              </p>
            </div>
          </div>
        </Card>

        {/* FAQ Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-foreground mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <Card className="bg-secondary/50 border-primary/20 p-6">
              <h3 className="font-bold text-foreground mb-2">Do CockCoins expire?</h3>
              <p className="text-sm text-muted-foreground">
                No, CockCoins never expire. Once purchased, you can use them anytime.
              </p>
            </Card>
            <Card className="bg-secondary/50 border-primary/20 p-6">
              <h3 className="font-bold text-foreground mb-2">Can I get a refund?</h3>
              <p className="text-sm text-muted-foreground">
                Refunds are available within 30 days of purchase if coins haven't been spent.
              </p>
            </Card>
            <Card className="bg-secondary/50 border-primary/20 p-6">
              <h3 className="font-bold text-foreground mb-2">Are there taxes?</h3>
              <p className="text-sm text-muted-foreground">
                Taxes may apply based on your location. Final price will be shown at checkout.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
