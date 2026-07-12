import { createFileRoute } from '@tanstack/react-router';
import { useVehicles } from '@/features/fleet/api';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const Route = createFileRoute('/_protected/fleet')({
  component: FleetRegistry,
});

function FleetRegistry() {
  // TanStack Query handles the loading and error states for us instantly
  const { data: vehicles, isLoading, isError } = useVehicles();

  if (isLoading) return <div className="p-8 text-muted-foreground animate-pulse">Loading fleet data...</div>;
  if (isError) return <div className="p-8 text-destructive">Failed to load vehicles from the server.</div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Fleet Registry</h2>
        <p className="text-muted-foreground">
          Master list of all transport assets and their current operational status.
        </p>
      </div>

      <div className="rounded-md border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="w-37.5">Reg. Number</TableHead>
              <TableHead>Vehicle Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Capacity (kg)</TableHead>
              <TableHead className="text-right">Odometer</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles?.map((vehicle) => (
              <TableRow key={vehicle.id}>
                <TableCell className="font-medium text-primary">
                  {vehicle.registration_number}
                </TableCell>
                <TableCell>{vehicle.name}</TableCell>
                <TableCell>{vehicle.type}</TableCell>
                <TableCell className="text-right">{vehicle.max_capacity}</TableCell>
                <TableCell className="text-right">{vehicle.odometer.toLocaleString()} km</TableCell>
                <TableCell className="text-right">
                  {/* Dynamic Badge styling based on the strict Enums we built */}
                  <Badge variant={
                    vehicle.status === 'Available' ? 'default' :
                    vehicle.status === 'On Trip' ? 'secondary' :
                    vehicle.status === 'In Shop' ? 'destructive' : 'outline'
                  }>
                    {vehicle.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            
            {vehicles?.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No vehicles found in the registry.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export {Route}