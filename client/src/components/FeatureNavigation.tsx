import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { 
  Play, 
  Users, 
  Radio, 
  ShoppingCart, 
  Trophy, 
  Zap,
  Search,
  Heart,
  MessageSquare,
  BarChart3,
  Settings,
  Wallet,
  FileText,
  Mail,
  Briefcase
} from "lucide-react";
import { useLocation } from "wouter";

const features = [
  {
    category: "Content",
    items: [
      { name: "Videos", href: "/videos", icon: Play, description: "Browse all videos" },
      { name: "Categories", href: "/categories", icon: Users, description: "Explore by category" },
      { name: "Live Streams", href: "/live", icon: Radio, description: "Watch live content" },
      { name: "Shorts", href: "/shorts", icon: Zap, description: "Short-form videos" },
    ]
  },
  {
    category: "Community",
    items: [
      { name: "Creators", href: "/creators", icon: Users, description: "Discover creators" },
      { name: "Following", href: "/feed/following", icon: Heart, description: "Your feed" },
      { name: "Comments", href: "/watch/1", icon: MessageSquare, description: "Join discussions" },
      { name: "Contests", href: "/contests", icon: Trophy, description: "Win rewards" },
    ]
  },
  {
    category: "Creator Tools",
    items: [
      { name: "Upload", href: "/upload", icon: Play, description: "Upload videos" },
      { name: "Analytics", href: "/creator/analytics", icon: BarChart3, description: "View stats" },
      { name: "Monetization", href: "/creator/analytics", icon: Wallet, description: "Earn money" },
      { name: "Onboarding", href: "/creator/onboarding", icon: Briefcase, description: "Get started" },
    ]
  },
  {
    category: "Shop",
    items: [
      { name: "Merchandise", href: "/merchandise", icon: ShoppingCart, description: "Buy merch" },
      { name: "CockCoin", href: "/buy-cockcoin", icon: Wallet, description: "Buy tokens" },
      { name: "Premium", href: "/premium", icon: Zap, description: "Premium access" },
    ]
  },
  {
    category: "Account",
    items: [
      { name: "Profile", href: "/user/profile", icon: Users, description: "Your profile" },
      { name: "Settings", href: "/settings", icon: Settings, description: "Preferences" },
      { name: "Search", href: "/search", icon: Search, description: "Find content" },
    ]
  },
  {
    category: "Company",
    items: [
      { name: "About", href: "/about", icon: FileText, description: "About us" },
      { name: "Contact", href: "/contact", icon: Mail, description: "Get in touch" },
      { name: "Careers", href: "/careers", icon: Briefcase, description: "Join us" },
      { name: "Affiliates", href: "/affiliates", icon: Users, description: "Partner with us" },
    ]
  },
];

export function FeatureNavigation() {
  const [, setLocation] = useLocation();

  return (
    <div className="space-y-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-serif font-bold text-primary mb-2">All Features</h1>
        <p className="text-muted-foreground">Explore everything Change for Strange has to offer</p>
      </div>

      {features.map((category) => (
        <div key={category.category}>
          <h2 className="text-2xl font-bold text-foreground mb-4 border-l-4 border-primary pl-4">
            {category.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {category.items.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.href}
                  className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all p-4 cursor-pointer group"
                  onClick={() => setLocation(item.href)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="bg-primary/20 p-2 rounded-lg group-hover:bg-primary/30 transition-colors">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">{item.name}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
