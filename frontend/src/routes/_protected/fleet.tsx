import { createFileRoute } from '@tanstack/react-router';
import { useVehicles, useFleetMutations, type Vehicle } from '@/features/fleet/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from 'react';
import { Plus } from 'lucide-react';

const Route = createFileRoute('/_protected/fleet')({
  component: FleetRegistry,
});

const vehicleSchema = z.object({
  registration_number: z.string().min(2, "Required"),
  name: z.string().min(2, "Required"),
  type: z.string().min(2, "Required"),
  max_capacity: z.string().min(1, "Required"),
  odometer: z.string().min(1, "Required"),
  acquisition_cost: z.string().min(1, "Required"),
});

function FleetRegistry() {
  const { data: vehicles, isLoading } = useVehicles();
  const { addVehicle, retireVehicle } = useFleetMutations();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<z.infer<typeof vehicleSchema>>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: { registration_number: "", name: "", type: "Truck", max_capacity: "", odometer: "0", acquisition_cost: "" }
  });

  const onSubmit = form.handleSubmit((values) => {
    addVehicle.mutate({
      ...values,
      max_capacity: Number(values.max_capacity),
      odometer: Number(values.odometer),
      acquisition_cost: Number(values.acquisition_cost)
    }, {
      onSuccess: () => {
        setIsOpen(false);
        form.reset();
      }
    });
  });

  if (isLoading) return <div className="p-8">Loading fleet...</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Fleet Registry</h2>
          <p className="text-muted-foreground">Manage transport assets.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Vehicle</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Register New Asset</DialogTitle></DialogHeader>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Controller name="registration_number" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>Reg. Number</FieldLabel><Input {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="name" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>Model Name</FieldLabel><Input {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="type" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>Type (Truck/Van)</FieldLabel><Input {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="max_capacity" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>Capacity (kg)</FieldLabel><Input type="number" {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="odometer" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>Odometer</FieldLabel><Input type="number" {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="acquisition_cost" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>Cost ($)</FieldLabel><Input type="number" {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
              </div>
              <Button type="submit" className="w-full" disabled={addVehicle.isPending}>Register Vehicle</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Reg. Number</TableHead>
              <TableHead>Model</TableHead>
              <TableHead className="text-right">Capacity (kg)</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles?.map((v: Vehicle) => (
              <TableRow key={v.id}>
                <TableCell className="font-medium text-primary">{v.registration_number}</TableCell>
                <TableCell>{v.name} ({v.type})</TableCell>
                <TableCell className="text-right">{v.max_capacity}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={v.status === 'Available' ? 'default' : v.status === 'In Shop' ? 'destructive' : 'outline'}>{v.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  {v.status === 'Available' && (
                     <Button size="sm" variant="destructive" onClick={() => retireVehicle.mutate(v.id)}>Retire</Button>
                  )}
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