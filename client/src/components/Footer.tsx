import { Button } from "@/components/ui/button";
import { Mail, Linkedin, Twitter, Github } from "lucide-react";
import { useLocation } from "wouter";

export function Footer() {
  const [, setLocation] = useLocation();
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Company: [
      { label: "About", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
      { label: "Affiliates", href: "/affiliates" },
    ],
    Product: [
      { label: "Features", href: "/features" },
      { label: "Pricing", href: "/pricing" },
      { label: "Security", href: "/security" },
      { label: "Blog", href: "/blog" },
    ],
    Legal: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Sitemap", href: "/sitemap" },
      { label: "Cookies", href: "/cookies" },
    ],
  };

  return (
    <footer className="border-t border-primary/10 bg-black/95 backdrop-blur-xl">
      {/* Ad Space - Footer Top */}
      <div className="border-b border-primary/10 bg-secondary/20 p-4 md:p-6 flex items-center justify-center min-h-[100px]">
        <div className="w-full max-w-4xl px-4 py-6 border border-dashed border-primary/30 rounded-lg flex items-center justify-center text-muted-foreground text-sm">
          📢 Advertisement Space (728x90 or 970x90)
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        {/* Footer Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/20 border border-primary/50 flex items-center justify-center">
                <span className="font-serif font-bold text-primary text-sm">S</span>
              </div>
              <span className="font-serif font-bold text-primary tracking-widest">STRANGE</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Curated content for a mature audience. Streaming the strange and exclusive.
            </p>
            <div className="flex gap-3 pt-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-primary"
                onClick={() => window.open("https://twitter.com", "_blank")}
              >
                <Twitter className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-primary"
                onClick={() => window.open("https://linkedin.com", "_blank")}
              >
                <Linkedin className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-primary"
                onClick={() => window.open("https://github.com", "_blank")}
              >
                <Github className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Links Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category} className="space-y-4">
              <h3 className="font-serif font-bold text-foreground">{category}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Button
                      variant="link"
                      className="text-muted-foreground hover:text-primary p-0 h-auto font-normal text-sm"
                      onClick={() => setLocation(link.href)}
                    >
                      {link.label}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Ad Space - Footer Middle */}
        <div className="border-y border-primary/10 py-8 mb-8 flex items-center justify-center">
          <div className="w-full max-w-2xl px-4 py-6 border border-dashed border-primary/30 rounded-lg flex items-center justify-center text-muted-foreground text-sm">
            📢 Advertisement Space (300x250 or 336x280)
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-6 mb-8">
          <div className="max-w-md">
            <h3 className="font-serif font-bold text-foreground mb-2">Stay Updated</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Get the latest news and exclusive content delivered to your inbox.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 bg-background border border-primary/20 rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50"
              />
              <Button
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => alert("Newsletter signup coming soon!")}
              >
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-primary/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>&copy; {currentYear} Jack D. Stranger Presents: Change for Strange. All rights reserved.</p>
          <div className="flex gap-6">
            <Button
              variant="link"
              className="text-muted-foreground hover:text-primary p-0 h-auto font-normal text-sm"
              onClick={() => setLocation("/privacy")}
            >
              Privacy Policy
            </Button>
            <Button
              variant="link"
              className="text-muted-foreground hover:text-primary p-0 h-auto font-normal text-sm"
              onClick={() => setLocation("/terms")}
            >
              Terms of Service
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}
