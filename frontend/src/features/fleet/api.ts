import { apiClient } from '@/lib/axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Matching your backend VehicleResponse schema
export interface Vehicle {
  id: number;
  registration_number: string;
  name: string;
  type: string;
  max_capacity: number;
  odometer: number;
  acquisition_cost: number;
  status: 'Available' | 'On Trip' | 'In Shop' | 'Retired';
}

export interface VehicleCreatePayload {
  registration_number: string;
  name: string;
  type: string;
  max_capacity: number;
  odometer: number;
  acquisition_cost: number;
}

const getVehicles = async (): Promise<Vehicle[]> => {
  const { data } = await apiClient.get('/vehicles/');
  return data;
};

export const useVehicles = () => {
  return useQuery({
    queryKey: ['vehicles'],
    queryFn: getVehicles,
  });
};

export const useFleetMutations = () => {
  const queryClient = useQueryClient();

  const addVehicle = useMutation({
    mutationFn: (payload: VehicleCreatePayload) => apiClient.post('/vehicles/', payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vehicles'] })
  });

  const retireVehicle = useMutation({
    mutationFn: (id: number) => apiClient.put(`/vehicles/${id}`, { status: 'Retired' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vehicles'] })
  });

  return { addVehicle, retireVehicle };
};