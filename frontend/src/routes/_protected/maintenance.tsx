import { createFileRoute } from '@tanstack/react-router';
import { useActiveMaintenance, useMaintenanceMutations } from '@/features/maintenance/api';
import { useVehicles } from '@/features/fleet/api';
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Wrench } from 'lucide-react';

const Route = createFileRoute('/_protected/maintenance')({
  component: MaintenanceHub,
});

const formSchema = z.object({
  vehicle_id: z.string().min(1, "Select a vehicle"),
  description: z.string().min(5, "Enter a description"),
  cost: z.string().min(1, "Enter estimated cost"),
  start_date: z.string().min(1, "Select start date"),
});

function MaintenanceHub() {
  const { data: logs, isLoading: logsLoading } = useActiveMaintenance();
  const { data: vehicles } = useVehicles();
  const { bookMaintenance, closeMaintenance } = useMaintenanceMutations();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { vehicle_id: "", description: "", cost: "", start_date: new Date().toISOString().split('T')[0] }
  });

  const onSubmit = form.handleSubmit((values) => {
    bookMaintenance.mutate({
      vehicle_id: Number(values.vehicle_id),
      description: values.description,
      cost: Number(values.cost),
      start_date: values.start_date,
    }, {
      onSuccess: () => form.reset()
    });
  });

  if (logsLoading) {
    return <div className="p-8 text-muted-foreground animate-pulse">Loading active work orders...</div>;
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Maintenance Hub</h2>
        <p className="text-muted-foreground">Manage fleet repairs and shop lifecycle.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT SIDE: BOOKING FORM */}
        <div className="lg:col-span-1 border border-border bg-card p-6 rounded-lg h-fit">
          <div className="flex items-center gap-2 mb-6">
            <Wrench className="h-5 w-5 text-primary" />
            <h3 className="text-xl font-semibold">Book Work Order</h3>
          </div>
          
          <form onSubmit={onSubmit} className="space-y-4">
            <Controller name="vehicle_id" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Select Available Vehicle</FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Choose vehicle" /></SelectTrigger>
                  <SelectContent>
                    {/* ONLY SHOW AVAILABLE VEHICLES! */}
                    {vehicles?.filter(v => v.status === "Available").map(v => (
                      <SelectItem key={v.id} value={String(v.id)}>{v.registration_number}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Controller name="description" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Repair Description</FieldLabel>
                <Input {...field} placeholder="e.g. Transmission Replacement" />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Controller name="cost" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Estimated Cost ($)</FieldLabel>
                <Input type="number" {...field} />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Controller name="start_date" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Start Date</FieldLabel>
                <Input type="date" {...field} />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Button type="submit" className="w-full mt-4" disabled={bookMaintenance.isPending}>
              {bookMaintenance.isPending ? "Booking..." : "Send to Shop"}
            </Button>
          </form>
        </div>

        {/* RIGHT SIDE: ACTIVE SHOP TABLE */}
        <div className="lg:col-span-2 border border-border bg-card rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Work Order ID</TableHead>
                <TableHead>Vehicle ID</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs?.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">WO-{log.id}</TableCell>
                  <TableCell className="text-primary">V-{log.vehicle_id}</TableCell>
                  <TableCell>{log.description}</TableCell>
                  <TableCell>${log.cost.toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => closeMaintenance.mutate(log.id)}
                      disabled={closeMaintenance.isPending}
                    >
                      Close & Release
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {logs?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No active work orders. The fleet is healthy!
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