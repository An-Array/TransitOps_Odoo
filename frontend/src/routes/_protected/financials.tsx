import { createFileRoute } from '@tanstack/react-router';
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useVehicles } from "@/features/fleet/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/axios";
import { Fuel, Wallet } from 'lucide-react';

const Route = createFileRoute('/_protected/financials')({
  component: FinancialsLedger,
});

// --- TYPE-SAFE SCHEMAS FOR HTML UI INPUTS ---
const fuelSchema = z.object({
  vehicle_id: z.string().min(1, "Select a vehicle"),
  liters: z.string().min(1, "Liters is required"),
  cost: z.string().min(1, "Cost is required"),
  date: z.string().min(1, "Select transaction date"),
});

const expenseSchema = z.object({
  vehicle_id: z.string().optional(),
  type: z.enum(["Toll", "Misc", "Maintenance"], { message: "Select an expense category" }),
  cost: z.string().min(1, "Cost is required"),
  date: z.string().min(1, "Select transaction date"),
  description: z.string().min(3, "Provide a brief description"),
});

// --- STRICT BACKEND PAYLOAD INTERFACES ---
interface FuelPayload {
  vehicle_id: number;
  liters: number;
  cost: number;
  date: string;
}

interface ExpensePayload {
  vehicle_id: number | null;
  type: "Toll" | "Misc" | "Maintenance";
  cost: number;
  date: string;
  description: string;
}

function FinancialsLedger() {
  const { data: vehicles } = useVehicles();
  const queryClient = useQueryClient();

  // --- REACT HOOK FORM INITIALIZATION ---
  const fuelForm = useForm<z.infer<typeof fuelSchema>>({
    resolver: zodResolver(fuelSchema),
    defaultValues: { vehicle_id: "", liters: "", cost: "", date: new Date().toISOString().split('T')[0] }
  });

  const expenseForm = useForm<z.infer<typeof expenseSchema>>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { vehicle_id: "", type: "Toll", cost: "", date: new Date().toISOString().split('T')[0], description: "" }
  });

  // --- MUTATIONS: INVALIDATE DASHBOARD MATH ON SUCCESS ---
  const fuelMutation = useMutation({
    mutationFn: (payload: FuelPayload) => apiClient.post("/financials/fuel", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      queryClient.invalidateQueries({ queryKey: ["vehicle-roi"] });
      fuelForm.reset({ vehicle_id: "", liters: "", cost: "", date: new Date().toISOString().split('T')[0] });
    }
  });

  const expenseMutation = useMutation({
    mutationFn: (payload: ExpensePayload) => apiClient.post("/financials/expenses", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      queryClient.invalidateQueries({ queryKey: ["vehicle-roi"] });
      expenseForm.reset({ vehicle_id: "", type: "Toll", cost: "", date: new Date().toISOString().split('T')[0], description: "" });
    }
  });

  // --- SUBMISSION HANDLERS WITH TYPE PARSING ---
  const onFuelSubmit = fuelForm.handleSubmit((values) => {
    fuelMutation.mutate({
      vehicle_id: Number(values.vehicle_id),
      liters: Number(values.liters),
      cost: Number(values.cost),
      date: values.date,
    });
  });

  const onExpenseSubmit = expenseForm.handleSubmit((values) => {
    expenseMutation.mutate({
      vehicle_id: values.vehicle_id ? Number(values.vehicle_id) : null,
      type: values.type,
      cost: Number(values.cost),
      date: values.date,
      description: values.description,
    });
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Financial Expense Tracking</h2>
        <p className="text-muted-foreground">Log fuel purchases and operational line-item expenditures.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* LEFT COLUMN: FUEL RECEIPT COMPONENT */}
        <div className="border border-border bg-card p-6 rounded-lg h-fit">
          <div className="flex items-center gap-2 mb-6">
            <Fuel className="h-5 w-5 text-primary" />
            <h3 className="text-xl font-semibold">Log Fuel Receipt</h3>
          </div>
          
          <form onSubmit={onFuelSubmit} className="space-y-4">
            <Controller name="vehicle_id" control={fuelForm.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Target Vehicle</FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Select vehicle asset" /></SelectTrigger>
                  <SelectContent>
                    {vehicles?.map(v => (
                      <SelectItem key={v.id} value={String(v.id)}>{v.registration_number} - {v.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <div className="grid grid-cols-2 gap-4">
              <Controller name="liters" control={fuelForm.control} render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Fuel Volume (Liters)</FieldLabel>
                  <Input type="number" step="any" {...field} placeholder="0.00" />
                  {fieldState.error && <FieldError errors={[fieldState.error]} />}
                </Field>
              )} />

              <Controller name="cost" control={fuelForm.control} render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Total Price ($)</FieldLabel>
                  <Input type="number" step="any" {...field} placeholder="0.00" />
                  {fieldState.error && <FieldError errors={[fieldState.error]} />}
                </Field>
              )} />
            </div>

            <Controller name="date" control={fuelForm.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Receipt Date</FieldLabel>
                <Input type="date" {...field} />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Button type="submit" className="w-full mt-2" disabled={fuelMutation.isPending}>
              {fuelMutation.isPending ? "Submitting Ledger..." : "Submit Fuel Log"}
            </Button>
          </form>
        </div>

        {/* RIGHT COLUMN: GENERAL EXPENSES COMPONENT */}
        <div className="border border-border bg-card p-6 rounded-lg h-fit">
          <div className="flex items-center gap-2 mb-6">
            <Wallet className="h-5 w-5 text-primary" />
            <h3 className="text-xl font-semibold">Log General Expense</h3>
          </div>

          <form onSubmit={onExpenseSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Controller name="type" control={expenseForm.control} render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Category</FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Toll">Road Tolls</SelectItem>
                      <SelectItem value="Maintenance">Maintenance Outlay</SelectItem>
                      <SelectItem value="Misc">Miscellaneous Fees</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.error && <FieldError errors={[fieldState.error]} />}
                </Field>
              )} />

              <Controller name="cost" control={expenseForm.control} render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Amount ($)</FieldLabel>
                  <Input type="number" step="any" {...field} placeholder="0.00" />
                  {fieldState.error && <FieldError errors={[fieldState.error]} />}
                </Field>
              )} />
            </div>

            <Controller name="vehicle_id" control={expenseForm.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Associated Asset (Optional)</FieldLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="None / General Cost" /></SelectTrigger>
                  <SelectContent>
                    {vehicles?.map(v => (
                      <SelectItem key={v.id} value={String(v.id)}>{v.registration_number}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Controller name="date" control={expenseForm.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Transaction Date</FieldLabel>
                <Input type="date" {...field} />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Controller name="description" control={expenseForm.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Description / Reference Notes</FieldLabel>
                <Input {...field} placeholder="e.g. Route 66 Toll Fee" />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Button type="submit" className="w-full mt-2" disabled={expenseMutation.isPending}>
              {expenseMutation.isPending ? "Submitting Ledger..." : "Submit Expense Log"}
            </Button>
          </form>
        </div>

      </div>
    </div>
  );
}
export {Route}