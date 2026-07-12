import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useVehicles } from "@/features/fleet/api";
import { useDrivers } from "@/features/drivers/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/axios";

// 1. Zod UI Schema: Everything is a string to perfectly match HTML inputs and shadcn selects
const dispatchSchema = z.object({
  source: z.string().min(1, "Source is required"),
  destination: z.string().min(1, "Destination is required"),
  vehicle_id: z.string().min(1, "Select a vehicle"),
  driver_id: z.string().min(1, "Select a driver"),
  cargo_weight: z.string().min(1, "Weight is required"),
  planned_distance: z.string().min(1, "Distance is required"),
});

// 2. Type for the UI Form
type DispatchFormValues = z.infer<typeof dispatchSchema>;

// 3. Strict Type for the Backend API Payload
interface TripCreatePayload {
  source: string;
  destination: string;
  vehicle_id: number;
  driver_id: number;
  cargo_weight: number;
  planned_distance: number;
}

export function DispatchForm() {
  const { data: vehicles } = useVehicles();
  const { data: drivers } = useDrivers();
  const queryClient = useQueryClient();

  const form = useForm<DispatchFormValues>({
    resolver: zodResolver(dispatchSchema), // <-- No more 'as any'!
    defaultValues: { source: "", destination: "", vehicle_id: "", driver_id: "", cargo_weight: "", planned_distance: "" }
  });

  const mutation = useMutation({
    // <-- Strictly typed payload, no more 'any'!
    mutationFn: (payload: TripCreatePayload) => apiClient.post("/trips/dispatch", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
      form.reset();
    }
  });

  // 4. Safely parse the strings to numbers during submission
  const onSubmit = form.handleSubmit((values) => {
    mutation.mutate({
      source: values.source,
      destination: values.destination,
      vehicle_id: Number(values.vehicle_id),
      driver_id: Number(values.driver_id),
      cargo_weight: Number(values.cargo_weight),
      planned_distance: Number(values.planned_distance),
    });
  });

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 border border-border rounded-lg bg-card">
      <Controller name="source" control={form.control} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>Source Location</FieldLabel>
          <Input {...field} placeholder="e.g. Warehouse A" />
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller name="destination" control={form.control} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>Destination</FieldLabel>
          <Input {...field} placeholder="e.g. Port B" />
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller name="vehicle_id" control={form.control} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>Assign Vehicle</FieldLabel>
          <Select onValueChange={field.onChange} value={field.value}>
            <SelectTrigger><SelectValue placeholder="Select Available Vehicle" /></SelectTrigger>
            <SelectContent>
              {vehicles?.filter(v => v.status === "Available").map(v => (
                <SelectItem key={v.id} value={String(v.id)}>{v.registration_number} ({v.max_capacity}kg max)</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller name="driver_id" control={form.control} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>Assign Driver</FieldLabel>
          <Select onValueChange={field.onChange} value={field.value}>
            <SelectTrigger><SelectValue placeholder="Select Available Driver" /></SelectTrigger>
            <SelectContent>
              {drivers?.filter(d => d.status === "Available").map(d => (
                <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller name="cargo_weight" control={form.control} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>Cargo Weight (kg)</FieldLabel>
          <Input type="number" {...field} />
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <Controller name="planned_distance" control={form.control} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel>Planned Distance (km)</FieldLabel>
          <Input type="number" {...field} />
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <div className="md:col-span-2 pt-2">
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Dispatching..." : "Dispatch Fleet Trip"}
        </Button>
      </div>
    </form>
  );
}