import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Lock, AlertCircle } from "lucide-react";
import { useEffect } from "react";

export default function AdminEntry() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      // Redirect non-admins after a brief delay
      const timer = setTimeout(() => {
        setLocation("/home");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [user, loading, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="bg-secondary/50 border-destructive/50 p-8 max-w-md text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-destructive/20 p-3 rounded-full">
              <Lock className="h-6 w-6 text-destructive" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            This area is restricted to administrators only. You will be redirected shortly.
          </p>
          <Button 
            onClick={() => setLocation("/home")}
            className="w-full"
          >
            Return to Home
          </Button>
        </Card>
      </div>
    );
  }

  // Admin user - show entry options
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-4">
              <div className="bg-primary/20 p-4 rounded-full">
                <Lock className="h-8 w-8 text-primary" />
              </div>
            </div>
            <h1 className="text-4xl font-serif font-bold text-primary mb-2">Admin Control Panel</h1>
            <p className="text-muted-foreground">Welcome back, {user.name || 'Admin'}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Moderation Dashboard */}
            <Card 
              className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all p-6 cursor-pointer group"
              onClick={() => setLocation("/admin/moderation")}
            >
              <div className="mb-4">
                <div className="bg-primary/20 p-3 rounded-lg w-fit group-hover:bg-primary/30 transition-colors">
                  <AlertCircle className="h-6 w-6 text-primary" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">Moderation Dashboard</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Review flagged content, manage user reports, and enforce community guidelines.
              </p>
              <Button variant="outline" className="w-full">Access Dashboard</Button>
            </Card>

            {/* Categories Manager */}
            <Card 
              className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all p-6 cursor-pointer group"
              onClick={() => setLocation("/admin/categories")}
            >
              <div className="mb-4">
                <div className="bg-primary/20 p-3 rounded-lg w-fit group-hover:bg-primary/30 transition-colors">
                  <AlertCircle className="h-6 w-6 text-primary" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">Categories Manager</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Customize category banners, icons, and display settings.
              </p>
              <Button variant="outline" className="w-full">Manage Categories</Button>
            </Card>

            {/* Analytics */}
            <Card 
              className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all p-6 cursor-pointer group"
              onClick={() => setLocation("/admin/analytics")}
            >
              <div className="mb-4">
                <div className="bg-primary/20 p-3 rounded-lg w-fit group-hover:bg-primary/30 transition-colors">
                  <AlertCircle className="h-6 w-6 text-primary" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">Platform Analytics</h2>
              <p className="text-sm text-muted-foreground mb-4">
                View platform statistics, user growth, and revenue metrics.
              </p>
              <Button variant="outline" className="w-full">View Analytics</Button>
            </Card>

            {/* Settings */}
            <Card 
              className="bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all p-6 cursor-pointer group"
              onClick={() => setLocation("/admin/settings")}
            >
              <div className="mb-4">
                <div className="bg-primary/20 p-3 rounded-lg w-fit group-hover:bg-primary/30 transition-colors">
                  <AlertCircle className="h-6 w-6 text-primary" />
                </div>
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">Admin Settings</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Configure platform settings, exchange rates, and system parameters.
              </p>
              <Button variant="outline" className="w-full">Go to Settings</Button>
            </Card>
          </div>

          <Card className="bg-secondary/50 border-primary/20 p-6">
            <h3 className="font-bold text-foreground mb-2">Quick Stats</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold text-primary">--</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Creators</p>
                <p className="text-2xl font-bold text-primary">--</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Videos</p>
                <p className="text-2xl font-bold text-primary">--</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Flagged Content</p>
                <p className="text-2xl font-bold text-destructive">--</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
