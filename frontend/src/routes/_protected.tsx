import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { useAuthStore } from '@/features/auth/store';
import { Sidebar } from '@/components/layout/Sidebar';

const Route = createFileRoute('/_protected')({
  beforeLoad: () => {
    // Check our Zustand store before rendering any child routes
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) {
      throw redirect({
        to: '/login',
      });
    }
  },
  component: ProtectedLayout,
});

function ProtectedLayout() {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground md:flex-row">
      <Sidebar/>
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}

export {Route}