import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { loginUser } from '@/features/auth/api';
import { useAuthStore } from '@/features/auth/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const Route = createFileRoute('/login')({
  component: LoginScreen,
});

function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const loginMutation = useMutation({
    mutationFn: () => loginUser(email, password),
    onSuccess: (data) => {
      setAuth(data.role); // Save the role for RBAC
      navigate({ to: '/' }); // Redirect to dashboard
    },
  });

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    loginMutation.mutate();
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Card className="w-100">
        <CardHeader>
          <CardTitle className="text-2xl">TransitOps</CardTitle>
          <CardDescription>Enter your credentials to access the terminal.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password"
                placeholder='********' 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
            {loginMutation.isError && (
              <p className="text-sm text-destructive">Invalid credentials. Please try again.</p>
            )}
            <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? "Authenticating..." : "Login"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export {Route}
