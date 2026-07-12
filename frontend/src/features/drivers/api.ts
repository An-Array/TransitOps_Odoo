import { apiClient } from '@/lib/axios';
import { useQuery } from '@tanstack/react-query';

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

const getDrivers = async (): Promise<Driver[]> => {
  const { data } = await apiClient.get('/drivers/');
  return data;
};

export const useDrivers = () => {
  return useQuery({ queryKey: ['drivers'], queryFn: getDrivers });
};