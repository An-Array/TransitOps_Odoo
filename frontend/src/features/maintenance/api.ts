import { apiClient } from '@/lib/axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export interface MaintenanceLog {
  id: number;
  vehicle_id: number;
  description: string;
  cost: number;
  start_date: string;
  is_closed: boolean;
}

export const useActiveMaintenance = () => {
  return useQuery({
    queryKey: ['maintenance'],
    queryFn: async (): Promise<MaintenanceLog[]> => {
      const { data } = await apiClient.get('/maintenance/');
      return data;
    },
  });
};

export const useMaintenanceMutations = () => {
  const queryClient = useQueryClient();

  const bookMaintenance = useMutation({
    mutationFn: (payload: { vehicle_id: number; description: string; cost: number; start_date: string }) => 
      apiClient.post('/maintenance/', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] }); // Refreshes fleet table (Available -> In Shop)
    }
  });

  const closeMaintenance = useMutation({
    mutationFn: (id: number) => apiClient.put(`/maintenance/${id}/close`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] }); // Refreshes fleet table (In Shop -> Available)
    }
  });

  return { bookMaintenance, closeMaintenance };
};