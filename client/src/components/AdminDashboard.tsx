import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/_core/hooks/useAuth';
import { AdminCategoryManager } from './AdminCategoryManager';
import { Users, Settings, BarChart3, Shield, LogOut } from 'lucide-react';

interface AdminStats {
  totalUsers: number;
  totalCreators: number;
  verifiedCreators: number;
  totalVerifications: number;
  pendingVerifications: number;
  activeStreams: number;
}

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  status: 'active' | 'suspended' | 'inactive';
}

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 1250,
    totalCreators: 85,
    verifiedCreators: 42,
    totalVerifications: 127,
    pendingVerifications: 8,
    activeStreams: 12,
  });
  const [users, setUsers] = useState<AdminUser[]>([
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      role: 'verified_creator',
      createdAt: '2026-01-15',
      status: 'active',
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'creator',
      createdAt: '2026-02-20',
      status: 'active',
    },
    {
      id: 3,
      name: 'Bob Johnson',
      email: 'bob@example.com',
      role: 'consumer',
      createdAt: '2026-03-10',
      status: 'suspended',
    },
  ]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSuspendUser = (id: number) => {
    if (confirm('Are you sure you want to suspend this user?')) {
      setUsers(
        users.map((u) =>
          u.id === id ? { ...u, status: 'suspended' as const } : u
        )
      );
      alert('User suspended');
    }
  };

  const handleReactivateUser = (id: number) => {
    setUsers(
      users.map((u) =>
        u.id === id ? { ...u, status: 'active' as const } : u
      )
    );
    alert('User reactivated');
  };

  const handlePromoteToCreator = (id: number) => {
    setUsers(
      users.map((u) =>
        u.id === id ? { ...u, role: 'creator' } : u
      )
    );
    alert('User promoted to creator');
  };

  const handleVerifyCreator = (id: number) => {
    setUsers(
      users.map((u) =>
        u.id === id ? { ...u, role: 'verified_creator' } : u
      )
    );
    alert('Creator verified');
  };

  if (user?.role !== 'admin') {
    return (
      <Card className="p-6 text-center">
        <p className="text-lg font-semibold text-destructive">
          Access Denied: Admin privileges required
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <Button variant="outline" onClick={logout}>
          <LogOut className="h-4 w-4 mr-2" />
          Log Out
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">
            <BarChart3 className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="users">
            <Users className="h-4 w-4 mr-2" />
            Users
          </TabsTrigger>
          <TabsTrigger value="categories">
            <Settings className="h-4 w-4 mr-2" />
            Categories
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6">
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-3xl font-bold">{stats.totalUsers}</p>
              <p className="text-xs text-muted-foreground mt-2">
                +12% from last month
              </p>
            </Card>

            <Card className="p-6">
              <p className="text-sm text-muted-foreground">Total Creators</p>
              <p className="text-3xl font-bold">{stats.totalCreators}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {stats.verifiedCreators} verified
              </p>
            </Card>

            <Card className="p-6">
              <p className="text-sm text-muted-foreground">Active Streams</p>
              <p className="text-3xl font-bold">{stats.activeStreams}</p>
              <p className="text-xs text-muted-foreground mt-2">
                Live now
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6">
              <p className="text-sm text-muted-foreground">
                Pending Verifications
              </p>
              <p className="text-3xl font-bold text-yellow-600">
                {stats.pendingVerifications}
              </p>
              <Button className="mt-4 w-full" size="sm">
                Review Verifications
              </Button>
            </Card>

            <Card className="p-6">
              <p className="text-sm text-muted-foreground">System Health</p>
              <Badge variant="default" className="mt-2">
                Operational
              </Badge>
              <p className="text-xs text-muted-foreground mt-2">
                All systems running normally
              </p>
            </Card>

            <Card className="p-6">
              <p className="text-sm text-muted-foreground">Last Backup</p>
              <p className="text-lg font-semibold mt-2">2 hours ago</p>
              <Button className="mt-4 w-full" size="sm" variant="outline">
                Backup Now
              </Button>
            </Card>
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <Input
                  placeholder="Search users by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-4">Name</th>
                      <th className="text-left py-2 px-4">Email</th>
                      <th className="text-left py-2 px-4">Role</th>
                      <th className="text-left py-2 px-4">Status</th>
                      <th className="text-left py-2 px-4">Joined</th>
                      <th className="text-left py-2 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-4">{u.name}</td>
                        <td className="py-3 px-4 text-sm">{u.email}</td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="capitalize">
                            {u.role.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            variant={
                              u.status === 'active' ? 'default' : 'destructive'
                            }
                          >
                            {u.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-sm">{u.createdAt}</td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            {u.role === 'consumer' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handlePromoteToCreator(u.id)}
                              >
                                Promote
                              </Button>
                            )}
                            {u.role === 'creator' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleVerifyCreator(u.id)}
                              >
                                Verify
                              </Button>
                            )}
                            {u.status === 'active' ? (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleSuspendUser(u.id)}
                              >
                                Suspend
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleReactivateUser(u.id)}
                              >
                                Reactivate
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories">
          <AdminCategoryManager />
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Security Settings</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded">
                <div>
                  <p className="font-medium">Two-Factor Authentication</p>
                  <p className="text-sm text-muted-foreground">
                    Require 2FA for admin accounts
                  </p>
                </div>
                <input type="checkbox" className="h-4 w-4" defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 border rounded">
                <div>
                  <p className="font-medium">IP Whitelist</p>
                  <p className="text-sm text-muted-foreground">
                    Restrict admin access to specific IPs
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Configure
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 border rounded">
                <div>
                  <p className="font-medium">Activity Logging</p>
                  <p className="text-sm text-muted-foreground">
                    Log all admin activities
                  </p>
                </div>
                <input type="checkbox" className="h-4 w-4" defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 border rounded">
                <div>
                  <p className="font-medium">Session Timeout</p>
                  <p className="text-sm text-muted-foreground">
                    Auto-logout after inactivity
                  </p>
                </div>
                <Input type="number" defaultValue="30" className="w-20" />
              </div>

              <Button className="w-full">Save Security Settings</Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
