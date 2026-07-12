import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { ThemeProvider } from './components/ThemeProvider';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import {NotFound} from '@/components/NotFound'
import { routeTree } from './routeTree.gen';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider, type DefaultError } from '@tanstack/react-query';
import { AxiosError } from 'axios';

// Centralized 401 handler
const handleUnauthorized = (error: DefaultError) => {
  const axiosError = error as AxiosError;
  if (axiosError.response?.status === 401) {
    console.error("Unauthorized! Redirecting to login...");

    router.navigate({to: "/login"})
  }
}

const queryClient = new QueryClient({
  defaultOptions:{
    queries: {
      staleTime: 0,
      refetchOnWindowFocus:true,
    }
  },
  queryCache: new QueryCache({
    onError: handleUnauthorized,
  }),
  mutationCache: new MutationCache({
    onError: handleUnauthorized,
  }),
});

const router = createRouter({
  routeTree,
  defaultNotFoundComponent: NotFound,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme='dark' storageKey='vite-ui-theme'>
      <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ReactQueryDevtools initialIsOpen={false}/>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
);
