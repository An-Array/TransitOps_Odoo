import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Shield, Key } from 'lucide-react';

const Route = createFileRoute('/_protected/settings')({
  component: SettingsPage,
});

interface UserProfile {
  id: number;
  email: string;
  role: string;
}

function SettingsPage() {
  const { data: user, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async (): Promise<UserProfile> => {
      const { data } = await apiClient.get('/users/me');
      return data;
    }
  });

  if (isLoading) return <div className="p-8">Loading profile...</div>;

  return (
    <div className="space-y-8 max-w-4xl mx-auto p-4">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">System Settings</h2>
        <p className="text-muted-foreground">Manage your account preferences and access levels.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* PROFILE CARD */}
        <Card className="bg-transparent border-muted-foreground/30">
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <CardTitle>Account Profile</CardTitle>
            </div>
            <CardDescription>Your current authenticated session details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-[100px_1fr] items-center">
              <span className="text-sm font-medium text-muted-foreground">User ID</span>
              <span className="font-mono bg-muted/30 px-2 py-1 rounded w-fit">{user?.id}</span>
            </div>
            <div className="grid grid-cols-[100px_1fr] items-center">
              <span className="text-sm font-medium text-muted-foreground">Email</span>
              <span>{user?.email}</span>
            </div>
            <div className="grid grid-cols-[100px_1fr] items-center">
              <span className="text-sm font-medium text-muted-foreground">Access Role</span>
              <Badge variant="default" className="w-fit">{user?.role}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* SECURITY CARD */}
        <Card className="bg-transparent border-muted-foreground/30">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <CardTitle>Security & RBAC</CardTitle>
            </div>
            <CardDescription>Access control limitations.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Your role dictates module visibility. As a <strong className="text-primary">{user?.role}</strong>, 
              the TanStack Router is actively suppressing access to unauthorized endpoints.
            </p>
            <div className="flex items-center gap-2 pt-2 text-sm text-green-500">
              <Key className="h-4 w-4" />
              <span>HttpOnly Session Token Active</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
export {Route}

