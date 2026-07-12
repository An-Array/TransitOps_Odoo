import { createFileRoute } from '@tanstack/react-router';
import { useVehicles } from '@/features/fleet/api';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/axios';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';

const Route = createFileRoute('/_protected/')({
  component: ExcalidrawDashboard,
});

// Define the Trip interface locally to satisfy the ESLint 'no-explicit-any' rule
interface Trip {
  id: number;
  source: string;
  destination: string;
  vehicle_id: number;
  driver_id: number;
  status: string;
}

function ExcalidrawDashboard() {
  const { data: vehicles, isLoading: vLoading } = useVehicles();
  const { data: trips, isLoading: tLoading } = useQuery({ 
    queryKey: ['trips'], 
    queryFn: () => apiClient.get('/trips/').then(res => res.data) 
  });

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  if (vLoading || tLoading) return <div className="p-8">Loading TransitOps...</div>;

  // 1. Fix the unused variable: Apply the filters directly to the data array
  const filteredVehicles = vehicles?.filter(v => {
    const matchesSearch = v.registration_number.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "All" || v.type === typeFilter;
    const matchesStatus = statusFilter === "All" || v.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  // 2. Drive the KPI blocks using the FILTERED list, so the UI is reactive!
  const activeVehicles = filteredVehicles?.filter(v => v.status === 'On Trip').length || 0;
  const availableVehicles = filteredVehicles?.filter(v => v.status === 'Available').length || 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4">
      
      <div className="flex flex-col gap-4 mb-8">
        <Input 
          placeholder="Search..." 
          className="max-w-md bg-transparent border-muted-foreground/30"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex gap-4">
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Filters</label>
            <div className="flex gap-4">
              {/* 3. Fix the TS Error: Coerce the potentially null value to our fallback string */}
              <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val || "All")}>
                {/* 4. Swapped w-[180px] to w-45 to appease the Tailwind intellisense warning */}
                <SelectTrigger className="w-45 bg-transparent border-muted-foreground/30">
                  <SelectValue placeholder="Vehicle Type: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Vehicle Type: All</SelectItem>
                  <SelectItem value="Truck">Truck</SelectItem>
                  <SelectItem value="Van">Van</SelectItem>
                  <SelectItem value="Car">Car</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "All")}>
                <SelectTrigger className="w-45 bg-transparent border-muted-foreground/30">
                  <SelectValue placeholder="Status: All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">Status: All</SelectItem>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="On Trip">On Trip</SelectItem>
                  <SelectItem value="In Shop">In Shop</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-md mb-8">
        <Card className="bg-transparent border-muted-foreground/30 rounded-none border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Active Vehicles</p>
            <p className="text-4xl font-bold">{activeVehicles}</p>
          </CardContent>
        </Card>
        <Card className="bg-transparent border-muted-foreground/30 rounded-none border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Available Vehicles</p>
            <p className="text-4xl font-bold">{availableVehicles}</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm text-muted-foreground uppercase tracking-wider">Recent Trips</h3>
        <Table>
          <TableHeader>
            <TableRow className="border-muted-foreground/20 hover:bg-transparent">
              <TableHead className="text-muted-foreground uppercase text-xs">Trip</TableHead>
              <TableHead className="text-muted-foreground uppercase text-xs">Vehicle</TableHead>
              <TableHead className="text-muted-foreground uppercase text-xs">Driver</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* 5. Replaced 'any' with the strictly typed 'Trip' interface */}
            {trips?.slice(0, 5).map((trip: Trip) => (
              <TableRow key={trip.id} className="border-muted-foreground/20">
                <TableCell className="font-medium">TR00{trip.id}</TableCell>
                <TableCell>
                  {vehicles?.find(v => v.id === trip.vehicle_id)?.registration_number || `V-${trip.vehicle_id}`}
                </TableCell>
                <TableCell>D-{trip.driver_id}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export {Route}