import { createFileRoute } from '@tanstack/react-router';
import 'katex/dist/katex.min.css';
import { InlineMath, } from 'react-katex';
import { useDashboardKPIs, useVehicleROI } from '@/features/financials/api';
import { Card, CardContent } from '@/components/ui/card';

const Route = createFileRoute('/_protected/analytics')({
  component: ReportsAndAnalytics,
});

function ReportsAndAnalytics() {
  const { data: kpis, isLoading: kpisLoading } = useDashboardKPIs();
  const { data: roiData, isLoading: roiLoading } = useVehicleROI();

  if (kpisLoading || roiLoading) return <div className="p-8 text-muted-foreground animate-pulse">Computing Analytics...</div>;

  // Derive metrics for the mockup
  const operationalCost = (kpis?.total_fuel_costs || 0) + (kpis?.total_maintenance_costs || 0);
  
  // Calculate average ROI across the fleet
  const totalROI = roiData?.reduce((sum, vehicle) => sum + vehicle.roi_percentage, 0) || 0;
  const avgROI = roiData?.length ? (totalROI / roiData.length).toFixed(1) : 0;

  // Sort vehicles by highest operational cost (Maintenance + Fuel) for the right-side chart
  const costliestVehicles = [...(roiData || [])]
    .map(v => ({
      ...v,
      total_cost: v.maintenance_cost + v.fuel_cost
    }))
    .sort((a, b) => b.total_cost - a.total_cost)
    .slice(0, 5); // Top 5

  // Mock revenue data for the bar chart (since backend doesn't provide time-series revenue yet)
  const monthlyRevenue = [40, 30, 45, 60, 55, 75, 50]; 

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">7. Reports & Analytics</h2>
      </div>

      {/* 4 KPI CARDS (Matches Excalidraw) */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-transparent border-muted-foreground/30 rounded-none border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2">Fuel Efficiency</p>
            <p className="text-2xl font-semibold">8.4 <span className="text-sm text-muted-foreground">km/l</span></p>
          </CardContent>
        </Card>
        
        <Card className="bg-transparent border-muted-foreground/30 rounded-none border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2">Fleet Utilization</p>
            <p className="text-2xl font-semibold">{kpis?.fleet_utilization_percentage.toFixed(0)}%</p>
          </CardContent>
        </Card>

        <Card className="bg-transparent border-muted-foreground/30 rounded-none border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2">Operational Cost</p>
            <p className="text-2xl font-semibold">${operationalCost.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card className="bg-transparent border-muted-foreground/30 rounded-none border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2">Vehicle ROI</p>
            <p className="text-2xl font-semibold">{avgROI}%</p>
          </CardContent>
        </Card>
      </div>

      {/* FORMULA TEXT */}
      <div className="text-sm text-muted-foreground font-mono bg-muted/20 p-2 rounded inline-block">
        <InlineMath math="ROI = {{Revenue} - ({Maintenance} + {Fuel})}/{{Acquisition Cost}}" />
      </div>


      <div className="grid grid-cols-2 gap-12 mt-8">
        {/* LEFT CHART: MONTHLY REVENUE */}
        <div>
          <h3 className="text-xs text-muted-foreground uppercase tracking-widest mb-6">Monthly Revenue</h3>
          <div className="flex items-end gap-2 h-48 border-b border-muted-foreground/30 pb-2">
            {monthlyRevenue.map((height, i) => (
              <div 
                key={i} 
                className="flex-1 bg-blue-500/80 hover:bg-blue-400 transition-colors rounded-t-sm"
                style={{ height: `${height}%` }}
              ></div>
            ))}
          </div>
        </div>

        {/* RIGHT CHART: TOP COSTLIEST VEHICLES */}
        <div>
          <h3 className="text-xs text-muted-foreground uppercase tracking-widest mb-6">Top Costliest Vehicles</h3>
          <div className="space-y-6">
            {costliestVehicles.map((vehicle, i) => {
              // Calculate percentage for the width of the bar (relative to the highest cost vehicle)
              const maxCost = costliestVehicles[0]?.total_cost || 1;
              const width = Math.max((vehicle.total_cost / maxCost) * 100, 5); 
              
              // Colors matching Excalidraw (Red, Orange, Blue)
              const colors = ['bg-red-400', 'bg-orange-400', 'bg-blue-400', 'bg-slate-400', 'bg-slate-400'];

              return (
                <div key={vehicle.vehicle_id} className="grid grid-cols-[80px_1fr] items-center gap-4">
                  <span className="text-xs font-medium text-muted-foreground uppercase truncate">
                    {vehicle.registration_number}
                  </span>
                  <div className="w-full bg-muted/20 h-4 rounded-sm overflow-hidden">
                    <div 
                      className={`h-full ${colors[i]}`} 
                      style={{ width: `${width}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
            
            {costliestVehicles.length === 0 && (
              <p className="text-sm text-muted-foreground">No cost data available yet.</p>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
export {Route}