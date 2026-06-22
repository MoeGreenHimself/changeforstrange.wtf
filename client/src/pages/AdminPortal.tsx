import { useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { AdminDashboard } from '@/components/AdminDashboard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getLoginUrl } from '@/const';
import { Shield, AlertCircle } from 'lucide-react';

export default function AdminPortal() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading admin portal...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <Card className="w-full max-w-md p-8">
          <div className="text-center space-y-4">
            <Shield className="h-12 w-12 mx-auto text-primary" />
            <h1 className="text-2xl font-bold">Admin Portal</h1>
            <p className="text-muted-foreground">
              You must be logged in to access the admin portal
            </p>
            <Button
              onClick={() => (window.location.href = getLoginUrl())}
              className="w-full"
            >
              Sign In
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <Card className="w-full max-w-md p-8">
          <div className="text-center space-y-4">
            <AlertCircle className="h-12 w-12 mx-auto text-destructive" />
            <h1 className="text-2xl font-bold">Access Denied</h1>
            <p className="text-muted-foreground">
              You do not have admin privileges to access this portal. If you believe
              this is an error, please contact support.
            </p>
            <Button variant="outline" onClick={() => (window.location.href = '/')}>
              Return to Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <AdminDashboard />
      </div>
    </div>
  );
}
