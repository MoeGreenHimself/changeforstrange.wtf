import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function About() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary mb-6 tracking-wider">
            About Strange
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Jack D. Stranger Presents: Change for Strange is a premium streaming platform curated for a mature audience seeking exclusive, unconventional, and thought-provoking content. We celebrate the strange, the bold, and the authentic.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-6">Our Mission</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-bold text-primary mb-3">Authenticity</h3>
              <p className="text-muted-foreground">
                We provide a platform where creators can express themselves without compromise, celebrating diverse perspectives and unconventional voices.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold text-primary mb-3">Quality</h3>
              <p className="text-muted-foreground">
                Every piece of content is curated to meet our standards for originality, production quality, and engagement with our discerning audience.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold text-primary mb-3">Community</h3>
              <p className="text-muted-foreground">
                We foster a vibrant community where creators and viewers connect over shared interests in the strange and extraordinary.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold text-primary mb-3">Innovation</h3>
              <p className="text-muted-foreground">
                We continuously evolve our platform with new features, monetization options, and tools to empower creators and enhance viewer experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-6">What We Offer</h2>
          <ul className="space-y-4 text-muted-foreground">
            <li className="flex gap-3">
              <span className="text-primary">✓</span>
              <span>Long-form and short-form video content with advanced search and discovery</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary">✓</span>
              <span>Creator monetization through subscriptions, tips, and exclusive content</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary">✓</span>
              <span>Live streaming capabilities with real-time audience engagement</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary">✓</span>
              <span>Content filtering and personalized recommendations</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary">✓</span>
              <span>Creator verification and trust badges for community credibility</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary">✓</span>
              <span>Multi-storage integration for flexible content management</span>
            </li>
          </ul>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-6">Join the Community</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Whether you're a creator looking to share your unique voice or a viewer seeking extraordinary content, Strange is your platform.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => setLocation("/home")}
            >
              Explore Content
            </Button>
            <Button
              variant="outline"
              className="border-primary/20 hover:bg-primary/5"
              onClick={() => setLocation("/contact")}
            >
              Get in Touch
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
