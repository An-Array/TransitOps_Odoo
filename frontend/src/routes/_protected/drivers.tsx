import { createFileRoute } from '@tanstack/react-router';
import {useState} from 'react';
import { useDrivers, useDriverMutations,type Driver } from '@/features/drivers/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus } from 'lucide-react';
import {AxiosError} from 'axios';

const Route = createFileRoute('/_protected/drivers')({
  component: DriverRegistry,
});

const driverSchema = z.object({
  name: z.string().min(2, "Required"),
  license_num: z.string().min(2, "Required"),
  license_category: z.string().min(1, "Required"),
  license_expiry: z.string().min(1, "Required"),
  contact: z.string().min(5, "Required"),
});

function DriverRegistry() {
  const { data: drivers, isLoading } = useDrivers();
  const { addDriver, suspendDriver } = useDriverMutations();
  const [isOpen, setIsOpen] = useState(false);
  // 2. Add a state to hold our API error messages
const [apiError, setApiError] = useState<string>("");

  const form = useForm<z.infer<typeof driverSchema>>({
    resolver: zodResolver(driverSchema),
    defaultValues: { name: "", license_num: "", license_category: "CDL", license_expiry: "", contact: "" }
  });

  const onSubmit = form.handleSubmit((values) => {
    // Clear any old errors when the user tries submitting again
    setApiError(""); 
    
    addDriver.mutate(values, {
      onSuccess: () => {
        setIsOpen(false);
        form.reset();
      },
      // 3. Catch the error and extract FastAPI's error detail!
      onError: (error) => {
        const axiosError = error as AxiosError<{ detail: string }>;
        const detail = axiosError.response?.data?.detail;
        
        // If FastAPI gives us a specific string (like "License already exists"), use it. 
        // Otherwise, provide a generic fallback.
        setApiError(
          typeof detail === 'string' 
            ? detail 
            : "Failed to register driver. Please check for duplicate licenses."
        );
      }
    });
  });

  if (isLoading) return <div className="p-8">Loading drivers...</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Driver Registry</h2>
          <p className="text-muted-foreground">Manage personnel and compliance.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger>
            <Button><Plus className="mr-2 h-4 w-4" /> Register Driver</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Register New Driver</DialogTitle></DialogHeader>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Controller name="name" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>Full Name</FieldLabel><Input {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="license_num" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>License #</FieldLabel><Input {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="license_category" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>Category</FieldLabel><Input {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="contact" control={form.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel>Contact / Phone</FieldLabel><Input {...field} /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
              </div>
              <Controller name="license_expiry" control={form.control} render={({field, fieldState}) => (
                <Field data-invalid={fieldState.invalid}><FieldLabel>License Expiry</FieldLabel><Input type="date" {...field} /><FieldError errors={[fieldState.error]} /></Field>
              )}/>
              {apiError && (
                <div className="p-3 bg-destructive/10 border border-destructive/50 text-destructive text-sm rounded-md font-medium">
                  {apiError}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={addDriver.isPending}>Register Driver</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>License No.</TableHead>
              <TableHead className="text-center">Score</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {drivers?.map((d: Driver) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium text-primary">{d.name}</TableCell>
                <TableCell>{d.license_num} <span className="text-xs text-muted-foreground ml-2">Exp: {d.license_expiry}</span></TableCell>
                <TableCell className="text-center font-bold">{d.safety_score}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={d.status === 'Available' ? 'default' : d.status === 'Suspended' ? 'destructive' : 'secondary'}>{d.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  {d.status === 'Available' && (
                    <Button size="sm" variant="destructive" onClick={() => suspendDriver.mutate(d.id)}>Suspend</Button>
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