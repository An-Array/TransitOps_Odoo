import { apiClient } from '@/lib/axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export const useTripActions = () => {
  const queryClient = useQueryClient();

  const completeTrip = useMutation({
    mutationFn: ({ id, revenue }: { id: number; revenue: number }) => 
      apiClient.put(`/trips/${id}/complete`, { revenue }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] }); // Refreshes ROI!
    }
  });

  const cancelTrip = useMutation({
    mutationFn: (id: number) => apiClient.put(`/trips/${id}/cancel`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
    }
  });

  return { completeTrip, cancelTrip };
};