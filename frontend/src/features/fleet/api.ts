import { apiClient } from '@/lib/axios';
import { useQuery } from '@tanstack/react-query';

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