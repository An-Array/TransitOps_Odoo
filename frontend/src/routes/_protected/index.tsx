import { createFileRoute } from '@tanstack/react-router';
import { useDashboardKPIs, useVehicleROI } from '@/features/financials/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Activity, Truck, Wrench, Fuel, TrendingUp } from 'lucide-react';

const Route = createFileRoute('/_protected/')({
  component: DashboardOverview,
});

function DashboardOverview() {
  const { data: kpis, isLoading: kpisLoading } = useDashboardKPIs();
  const { data: roiData, isLoading: roiLoading } = useVehicleROI();

  if (kpisLoading || roiLoading) {
    return <div className="p-8 text-muted-foreground animate-pulse">Aggregating fleet analytics...</div>;
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Fleet Dashboard</h2>
        <p className="text-muted-foreground">Real-time operational metrics and financial performance.</p>
      </div>

      {/* KPI CARDS GRID */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Trips</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpis?.active_trips_count || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fleet Utilization</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpis?.fleet_utilization_percentage.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Of {kpis?.total_fleet_vehicles} total vehicles</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fuel Costs</CardTitle>
            <Fuel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${kpis?.total_fuel_costs.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Maintenance Costs</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${kpis?.total_maintenance_costs.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* VEHICLE ROI REPORT TABLE */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h3 className="text-xl font-semibold">Vehicle ROI Report</h3>
        </div>
        <div className="rounded-md border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Registration</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">Fuel Cost</TableHead>
                <TableHead className="text-right">Maintenance Cost</TableHead>
                <TableHead className="text-right">Acquisition Cost</TableHead>
                <TableHead className="text-right font-bold">ROI %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roiData?.map((row) => (
                <TableRow key={row.vehicle_id}>
                  <TableCell className="font-medium text-primary">{row.registration_number}</TableCell>
                  <TableCell className="text-right text-green-500">${row.revenue.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-red-400">${row.fuel_cost.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-red-400">${row.maintenance_cost.toLocaleString()}</TableCell>
                  <TableCell className="text-right">${row.acquisition_cost.toLocaleString()}</TableCell>
                  <TableCell className={`text-right font-bold ${row.roi_percentage >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {row.roi_percentage.toFixed(2)}%
                  </TableCell>
                </TableRow>
              ))}
              {roiData?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No financial data available yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

export {Route}