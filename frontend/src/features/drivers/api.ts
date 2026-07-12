import { apiClient } from '@/lib/axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export interface Driver {
  id: number;
  name: string;
  license_num: string;
  license_category: string;
  license_expiry: string;
  contact: string;
  safety_score: number;
  status: 'Available' | 'On Trip' | 'Off Duty' | 'Suspended';
}

export interface DriverCreatePayload {
  name: string;
  license_num: string;
  license_category: string;
  license_expiry: string;
  contact: string;
}

const getDrivers = async (): Promise<Driver[]> => {
  const { data } = await apiClient.get('/drivers/');
  return data;
};

export const useDrivers = () => {
  return useQuery({ queryKey: ['drivers'], queryFn: getDrivers });
};
export const useDriverMutations = () => {
  const queryClient = useQueryClient();

  const addDriver = useMutation({
    mutationFn: (payload: DriverCreatePayload) => apiClient.post('/drivers/', payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['drivers'] })
  });

  const suspendDriver = useMutation({
    mutationFn: (id: number) => apiClient.put(`/drivers/${id}`, { status: 'Suspended' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['drivers'] })
  });

  return { addDriver, suspendDriver };
};