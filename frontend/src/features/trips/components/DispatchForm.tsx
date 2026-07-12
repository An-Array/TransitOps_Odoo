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
import { AxiosError } from "axios";
import { useState } from "react";

const dispatchSchema = z.object({
  source: z.string().min(1, "Source is required"),
  destination: z.string().min(1, "Destination is required"),
  vehicle_id: z.string().min(1, "Select a vehicle"),
  driver_id: z.string().min(1, "Select a driver"),
  cargo_weight: z.string().min(1, "Weight is required"),
  planned_distance: z.string().min(1, "Distance is required"),
});

type DispatchFormValues = z.infer<typeof dispatchSchema>;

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
  
  // NEW: State for our error banner
  const [apiError, setApiError] = useState("");

  const form = useForm<DispatchFormValues>({
    resolver: zodResolver(dispatchSchema),
    defaultValues: { source: "", destination: "", vehicle_id: "", driver_id: "", cargo_weight: "", planned_distance: "" }
  });

  const mutation = useMutation({
    mutationFn: (payload: TripCreatePayload) => apiClient.post("/trips/dispatch", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      form.reset();
      setApiError(""); // Clear errors on success
    }
  });

  const onSubmit = form.handleSubmit((values) => {
    setApiError(""); // Clear previous errors
    
    // 1. FRONTEND VALIDATION: Check capacity before hitting the API
    const selectedVehicle = vehicles?.find(v => String(v.id) === values.vehicle_id);
    if (selectedVehicle && Number(values.cargo_weight) > selectedVehicle.max_capacity) {
      setApiError(`Overload Error: Cargo weight (${values.cargo_weight}kg) exceeds the selected vehicle's maximum capacity of ${selectedVehicle.max_capacity}kg.`);
      return;
    }

    // 2. BACKEND MUTATION
    mutation.mutate({
      source: values.source,
      destination: values.destination,
      vehicle_id: Number(values.vehicle_id),
      driver_id: Number(values.driver_id),
      cargo_weight: Number(values.cargo_weight),
      planned_distance: Number(values.planned_distance),
    }, {
      // 3. CATCH BACKEND ERRORS
      onError: (error) => {
        const axiosError = error as AxiosError<{ detail: string }>;
        const detail = axiosError.response?.data?.detail;
        setApiError(typeof detail === 'string' ? detail : "Failed to dispatch trip. Please check asset availability.");
      }
    });
  });

  return (
    <div className="space-y-4">
      {/* ERROR BANNER */}
      {apiError && (
        <div className="p-4 bg-destructive/10 border border-destructive/50 text-destructive text-sm rounded-md font-medium">
          {apiError}
        </div>
      )}

      <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 border border-muted-foreground/20 rounded-lg bg-transparent">
        
        <Controller name="source" control={form.control} render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel className="text-xs uppercase text-muted-foreground">Source Location</FieldLabel>
            <Input {...field} className="bg-transparent border-muted-foreground/30" placeholder="e.g. Warehouse A" />
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />

        <Controller name="destination" control={form.control} render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel className="text-xs uppercase text-muted-foreground">Destination</FieldLabel>
            <Input {...field} className="bg-transparent border-muted-foreground/30" placeholder="e.g. Port B" />
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />

        <Controller name="vehicle_id" control={form.control} render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel className="text-xs uppercase text-muted-foreground">Assign Vehicle</FieldLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <SelectTrigger className="bg-transparent border-muted-foreground/30"><SelectValue placeholder="Select Available Vehicle" /></SelectTrigger>
              <SelectContent>
                {vehicles?.filter(v => v.status === "Available").map(v => (
                  <SelectItem key={v.id} value={String(v.id)}>{v.registration_number} (Max: {v.max_capacity}kg)</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />

        <Controller name="driver_id" control={form.control} render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel className="text-xs uppercase text-muted-foreground">Assign Driver</FieldLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <SelectTrigger className="bg-transparent border-muted-foreground/30"><SelectValue placeholder="Select Available Driver" /></SelectTrigger>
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
            <FieldLabel className="text-xs uppercase text-muted-foreground">Cargo Weight (kg)</FieldLabel>
            <Input type="number" {...field} className="bg-transparent border-muted-foreground/30" />
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />

        <Controller name="planned_distance" control={form.control} render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel className="text-xs uppercase text-muted-foreground">Planned Distance (km)</FieldLabel>
            <Input type="number" {...field} className="bg-transparent border-muted-foreground/30" />
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />

        <div className="md:col-span-2 pt-2">
          <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white" disabled={mutation.isPending}>
            {mutation.isPending ? "Validating & Dispatching..." : "Dispatch Fleet Trip"}
          </Button>
        </div>
      </form>
    </div>
  );
}