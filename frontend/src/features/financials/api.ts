import { apiClient } from '@/lib/axios';
import { useQuery } from '@tanstack/react-query';

// Type definitions matching your FastAPI schemas
export interface DashboardKPIs {
  active_trips_count: number;
  total_fleet_vehicles: number;
  fleet_utilization_percentage: number;
  total_maintenance_costs: number;
  total_fuel_costs: number;
}

export interface VehicleROI {
  vehicle_id: number;
  registration_number: string;
  revenue: number;
  maintenance_cost: number;
  fuel_cost: number;
  acquisition_cost: number;
  roi_percentage: number;
}

export const useDashboardKPIs = () => {
  return useQuery({
    queryKey: ['dashboard-kpis'],
    queryFn: async (): Promise<DashboardKPIs> => {
      const { data } = await apiClient.get('/financials/analytics/dashboard');
      return data;
    },
  });
};

export const useVehicleROI = () => {
  return useQuery({
    queryKey: ['vehicle-roi'],
    queryFn: async (): Promise<VehicleROI[]> => {
      const { data } = await apiClient.get('/financials/analytics/roi');
      return data;
    },
  });
};