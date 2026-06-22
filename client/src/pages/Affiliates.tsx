import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { TrendingUp, Users, Gift, BarChart3 } from "lucide-react";

export default function Affiliates() {
  const [, setLocation] = useLocation();

  const benefits = [
    {
      icon: TrendingUp,
      title: "Competitive Commission",
      description: "Earn 25% commission on all referred subscriptions for the first year.",
    },
    {
      icon: Users,
      title: "Dedicated Support",
      description: "Get personalized support from our affiliate manager to help you succeed.",
    },
    {
      icon: Gift,
      title: "Marketing Materials",
      description: "Access banners, videos, and content to promote Strange across your channels.",
    },
    {
      icon: BarChart3,
      title: "Real-time Analytics",
      description: "Track clicks, conversions, and earnings with our comprehensive dashboard.",
    },
  ];

  const tiers = [
    {
      name: "Bronze",
      referrals: "0-50",
      commission: "25%",
      bonus: "None",
    },
    {
      name: "Silver",
      referrals: "51-200",
      commission: "30%",
      bonus: "$500 bonus at tier",
    },
    {
      name: "Gold",
      referrals: "201-500",
      commission: "35%",
      bonus: "$2,000 bonus at tier",
    },
    {
      name: "Platinum",
      referrals: "500+",
      commission: "40%",
      bonus: "$5,000 bonus at tier",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary mb-6 tracking-wider">
            Affiliate Program
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Earn recurring commissions by referring creators and viewers to Strange. Join our growing network of affiliates.
          </p>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => alert("Affiliate signup coming soon!")}
          >
            Apply to Join
          </Button>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-8">Why Affiliate With Us?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="p-6 bg-secondary/20 border border-primary/10 rounded-lg">
                  <Icon className="h-8 w-8 text-primary mb-3" />
                  <h3 className="font-bold text-foreground mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Commission Tiers */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-8">Commission Structure</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {tiers.map((tier, index) => (
              <div
                key={index}
                className="p-6 bg-secondary/20 border border-primary/10 rounded-lg text-center"
              >
                <h3 className="text-xl font-bold text-primary mb-4">{tier.name}</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Referrals</p>
                    <p className="font-bold text-foreground">{tier.referrals}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Commission</p>
                    <p className="font-bold text-primary text-lg">{tier.commission}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Bonus</p>
                    <p className="font-bold text-foreground">{tier.bonus}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-8">How It Works</h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-2">Sign Up</h3>
                <p className="text-muted-foreground">
                  Apply for our affiliate program and get approved within 24 hours.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-2">Get Your Links</h3>
                <p className="text-muted-foreground">
                  Receive unique referral links and marketing materials to share.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-2">Share & Promote</h3>
                <p className="text-muted-foreground">
                  Share your links on your website, social media, email list, or other channels.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                4
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-2">Earn Commissions</h3>
                <p className="text-muted-foreground">
                  Get paid 25-40% commission for every subscription generated through your referral link.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-8">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-foreground mb-2">How often do I get paid?</h3>
              <p className="text-muted-foreground">
                Commissions are paid monthly via PayPal or bank transfer on the 15th of each month.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-foreground mb-2">What's the cookie duration?</h3>
              <p className="text-muted-foreground">
                Our affiliate cookies last 90 days, so you earn commission on any subscription within 90 days of the click.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-foreground mb-2">Can I promote to my own audience?</h3>
              <p className="text-muted-foreground">
                Yes! You can promote Strange to your email list, social media followers, website, or any audience you have access to.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-foreground mb-2">Is there a minimum payout?</h3>
              <p className="text-muted-foreground">
                Yes, the minimum payout is $50. If you haven't reached $50 by month-end, it rolls over to the next month.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-6">Ready to Start Earning?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join hundreds of affiliates already earning with Strange.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => alert("Affiliate signup coming soon!")}
            >
              Apply Now
            </Button>
            <Button
              variant="outline"
              className="border-primary/20 hover:bg-primary/5"
              onClick={() => setLocation("/contact")}
            >
              Questions?
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
