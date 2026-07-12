import { createFileRoute } from '@tanstack/react-router';
import { useDrivers } from '@/features/drivers/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const Route = createFileRoute('/_protected/drivers')({
  component: DriverRegistry,
});

function DriverRegistry() {
  const { data: drivers, isLoading } = useDrivers();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold tracking-tight">Driver Registry</h2>
      <div className="rounded-md border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Name</TableHead>
              <TableHead>License No.</TableHead>
              <TableHead className="text-right">Safety Score</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {drivers?.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">{d.name}</TableCell>
                <TableCell>{d.license_num}</TableCell>
                <TableCell className="text-right">{d.safety_score}</TableCell>
                <TableCell className="text-right">
                  <Badge variant={d.status === 'Available' ? 'default' : 'secondary'}>
                    {d.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
export {Route}