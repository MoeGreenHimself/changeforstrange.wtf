import { Button } from "@/components/ui/button";
import { Menu, X, Search, LogIn, UserPlus, User, LogOut } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { NotificationDropdown } from "./NotificationDropdown";

export function Header() {
  const [, setLocation] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { user, isAuthenticated, logout } = useAuth();

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
    }
  };

  const mainNavItems = [
    { label: "Videos", href: "/videos" },
    { label: "Categories", href: "/categories" },
    { label: "Live Streams", href: "/live" },
    { label: "Creators", href: "/creators" },
    { label: "Contests", href: "/contests" },
    { label: "Merchandise", href: "/merchandise" },
    { label: "Buy CockCoins", href: "/buy-cockcoin" },
    { label: "My Wallet", href: "/wallet" },
  ];

  const footerNavItems = [
    { label: "Home", href: "/home" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Careers", href: "/careers" },
    { label: "Affiliates", href: "/affiliates" },
    { label: "Creator Wallet", href: "/creator/wallet" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-primary/10 bg-black/95 backdrop-blur-xl">
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        {/* Logo */}
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => setLocation("/")}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/20 border border-primary/50 flex items-center justify-center">
            <span className="font-serif font-bold text-primary text-sm">S</span>
          </div>
          <span className="hidden sm:inline font-serif font-bold text-primary tracking-widest">STRANGE</span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {mainNavItems.map((item) => (
            <Button
              key={item.href}
              variant="ghost"
              size="sm"
              onClick={() => setLocation(item.href)}
              className="text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors"
            >
              {item.label}
            </Button>
          ))}
        </nav>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-xs mx-4 relative">
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearch}
            className="w-full bg-secondary/50 border border-primary/20 rounded-full px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        </div>

        {/* Auth Buttons */}
        <div className="flex items-center gap-2">
          {isAuthenticated && user ? (
            <>
              <NotificationDropdown />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/profile")}
                className="hidden sm:flex text-muted-foreground hover:text-primary"
              >
                <User className="w-4 h-4 mr-2" />
                My Profile
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="hidden sm:flex text-muted-foreground hover:text-primary"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Log Out
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/auth/login")}
                className="hidden sm:flex text-muted-foreground hover:text-primary"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Log In
              </Button>
              <Button
                size="sm"
                onClick={() => setLocation("/auth/signup")}
                className="hidden sm:flex bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Sign Up
              </Button>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden border-t border-primary/10 bg-black/95 px-4 py-4">
          <nav className="flex flex-col gap-2">
            {mainNavItems.map((item) => (
              <Button
                key={item.href}
                variant="ghost"
                className="w-full justify-start text-muted-foreground hover:text-primary hover:bg-primary/5"
                onClick={() => {
                  setLocation(item.href);
                  setIsMenuOpen(false);
                }}
              >
                {item.label}
              </Button>
            ))}
            <div className="border-t border-primary/10 my-2" />
            {footerNavItems.map((item) => (
              <Button
                key={item.href}
                variant="ghost"
                className="w-full justify-start text-muted-foreground hover:text-primary hover:bg-primary/5 text-sm"
                onClick={() => {
                  setLocation(item.href);
                  setIsMenuOpen(false);
                }}
              >
                {item.label}
              </Button>
            ))}
            <div className="border-t border-primary/10 my-2" />
            {isAuthenticated && user ? (
              <>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground hover:text-primary hover:bg-primary/5 text-sm"
                  onClick={() => {
                    setLocation("/profile");
                    setIsMenuOpen(false);
                  }}
                >
                  <User className="w-4 h-4 mr-2" />
                  My Profile
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground hover:text-primary hover:bg-primary/5 text-sm"
                  onClick={() => {
                    logout();
                    setIsMenuOpen(false);
                  }}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Log Out
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground hover:text-primary hover:bg-primary/5 text-sm"
                  onClick={() => {
                    setLocation("/auth/login");
                    setIsMenuOpen(false);
                  }}
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Log In
                </Button>
                <Button
                  className="w-full justify-start bg-primary hover:bg-primary/90 text-primary-foreground text-sm"
                  onClick={() => {
                    setLocation("/auth/signup");
                    setIsMenuOpen(false);
                  }}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Sign Up
                </Button>
              </>
            )
            }
          </nav>
        </div>
      )}
    </header>
  );
}
