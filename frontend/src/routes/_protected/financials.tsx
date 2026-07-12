import { createFileRoute } from '@tanstack/react-router';
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useVehicles } from "@/features/fleet/api";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/axios";
import { Plus, Fuel } from 'lucide-react';
import { useState } from 'react';

const Route = createFileRoute('/_protected/financials')({
  component: FinancialsLedger,
});

// --- STRICT BACKEND INTERFACES ---
interface FuelCreatePayload {
  vehicle_id: number;
  liters: number;
  cost: number;
  date: string;
}

interface ExpenseCreatePayload {
  vehicle_id: number | null;
  type: "Toll" | "Misc" | "Maintenance";
  cost: number;
  date: string;
  description: string;
}

interface FuelLog {
  id: number;
  vehicle_id: number;
  liters: number;
  cost: number;
  date: string;
}

interface ExpenseLog {
  id: number;
  vehicle_id: number | null;
  type: string;
  cost: number;
  date: string;
  description: string;
}

// What the unified table row looks like
interface LedgerItem {
  uid: string; // Unique ID combining type + DB id
  date: string;
  ledgerType: string;
  vehicle_id: number | null;
  desc: string;
  cost: number;
}

// --- TYPE-SAFE SCHEMAS ---
const fuelSchema = z.object({
  vehicle_id: z.string().min(1, "Select a vehicle"),
  liters: z.string().min(1, "Liters required"),
  cost: z.string().min(1, "Cost required"),
  date: z.string().min(1, "Select date"),
});

const expenseSchema = z.object({
  vehicle_id: z.string().optional(),
  type: z.enum(["Toll", "Misc", "Maintenance"], { message: "Select category" }),
  cost: z.string().min(1, "Cost required"),
  date: z.string().min(1, "Select date"),
  description: z.string().min(3, "Provide description"),
});

// --- API HOOKS ---
const useLedgerData = () => {
  const fuelQuery = useQuery({ queryKey: ['fuel'], queryFn: () => apiClient.get('/financials/fuel').then(res => res.data) });
  const expenseQuery = useQuery({ queryKey: ['expenses'], queryFn: () => apiClient.get('/financials/expenses').then(res => res.data) });
  return { fuel: fuelQuery.data || [], expenses: expenseQuery.data || [], isLoading: fuelQuery.isLoading || expenseQuery.isLoading };
};

function FinancialsLedger() {
  const { data: vehicles } = useVehicles();
  const { fuel, expenses, isLoading } = useLedgerData();
  const queryClient = useQueryClient();

  const [isFuelOpen, setIsFuelOpen] = useState(false);
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);

  const fuelForm = useForm<z.infer<typeof fuelSchema>>({
    resolver: zodResolver(fuelSchema),
    defaultValues: { vehicle_id: "", liters: "", cost: "", date: new Date().toISOString().split('T')[0] }
  });

  const expenseForm = useForm<z.infer<typeof expenseSchema>>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { vehicle_id: "", type: "Toll", cost: "", date: new Date().toISOString().split('T')[0], description: "" }
  });

  const fuelMutation = useMutation({
    mutationFn: (payload: FuelCreatePayload) => apiClient.post("/financials/fuel", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fuel"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      queryClient.invalidateQueries({ queryKey: ["vehicle-roi"] });
      setIsFuelOpen(false);
      fuelForm.reset();
    }
  });

  const expenseMutation = useMutation({
    mutationFn: (payload: ExpenseCreatePayload) => apiClient.post("/financials/expenses", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      queryClient.invalidateQueries({ queryKey: ["vehicle-roi"] });
      setIsExpenseOpen(false);
      expenseForm.reset();
    }
  });

  const onFuelSubmit = fuelForm.handleSubmit((values) => {
    fuelMutation.mutate({ ...values, vehicle_id: Number(values.vehicle_id), liters: Number(values.liters), cost: Number(values.cost) });
  });

  const onExpenseSubmit = expenseForm.handleSubmit((values) => {
    expenseMutation.mutate({ ...values, vehicle_id: values.vehicle_id ? Number(values.vehicle_id) : null, cost: Number(values.cost) });
  });

  // Combine and sort both arrays into a unified ledger
  const unifiedLedger = [
    ...fuel.map((f: FuelLog) => ({ ...f, ledgerType: 'Fuel', desc: `${f.liters} Liters` })),
    ...expenses.map((e: ExpenseLog) => ({ ...e, ledgerType: e.type, desc: e.description }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (isLoading) return <div className="p-8">Loading Ledger...</div>;

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4">
      
      {/* HEADER WITH TOP RIGHT BUTTONS */}
      <div className="flex justify-between items-end border-b border-border pb-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">6. Financial Ledger</h2>
          <p className="text-muted-foreground text-sm">Track fuel and operational expenses.</p>
        </div>
        
        <div className="flex gap-4">
          {/* FUEL MODAL */}
          <Dialog open={isFuelOpen} onOpenChange={setIsFuelOpen}>
            <DialogTrigger>
              <Button variant="outline" className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10">
                <Fuel className="mr-2 h-4 w-4" /> Add Fuel Log
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Log Fuel Receipt</DialogTitle></DialogHeader>
              <form onSubmit={onFuelSubmit} className="space-y-4 pt-4">
                <Controller name="vehicle_id" control={fuelForm.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel className="text-xs uppercase text-muted-foreground">Target Vehicle</FieldLabel>
                  <Select onValueChange={(val) => field.onChange(val || "")} value={field.value}>
                    <SelectTrigger className="bg-transparent border-muted-foreground/30"><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                    <SelectContent>{vehicles?.map(v => <SelectItem key={v.id} value={String(v.id)}>V-{v.id} ({v.registration_number})</SelectItem>)}</SelectContent>
                  </Select><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <div className="grid grid-cols-2 gap-4">
                  <Controller name="liters" control={fuelForm.control} render={({field, fieldState}) => (
                    <Field data-invalid={fieldState.invalid}><FieldLabel className="text-xs uppercase text-muted-foreground">Volume (L)</FieldLabel>
                    <Input type="number" step="any" {...field} className="bg-transparent border-muted-foreground/30" /><FieldError errors={[fieldState.error]} /></Field>
                  )}/>
                  <Controller name="cost" control={fuelForm.control} render={({field, fieldState}) => (
                    <Field data-invalid={fieldState.invalid}><FieldLabel className="text-xs uppercase text-muted-foreground">Total ($)</FieldLabel>
                    <Input type="number" step="any" {...field} className="bg-transparent border-muted-foreground/30" /><FieldError errors={[fieldState.error]} /></Field>
                  )}/>
                </div>
                <Controller name="date" control={fuelForm.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel className="text-xs uppercase text-muted-foreground">Date</FieldLabel>
                  <Input type="date" {...field} className="bg-transparent border-muted-foreground/30" /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white" disabled={fuelMutation.isPending}>Submit Fuel Log</Button>
              </form>
            </DialogContent>
          </Dialog>

          {/* EXPENSE MODAL */}
          <Dialog open={isExpenseOpen} onOpenChange={setIsExpenseOpen}>
            <DialogTrigger>
              <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                <Plus className="mr-2 h-4 w-4" /> Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Log General Expense</DialogTitle></DialogHeader>
              <form onSubmit={onExpenseSubmit} className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <Controller name="type" control={expenseForm.control} render={({field, fieldState}) => (
                    <Field data-invalid={fieldState.invalid}><FieldLabel className="text-xs uppercase text-muted-foreground">Category</FieldLabel>
                    <Select onValueChange={(val) => field.onChange(val || "")} value={field.value}>
                      <SelectTrigger className="bg-transparent border-muted-foreground/30"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Toll">Road Tolls</SelectItem>
                        <SelectItem value="Maintenance">Maintenance</SelectItem>
                        <SelectItem value="Misc">Miscellaneous</SelectItem>
                      </SelectContent>
                    </Select><FieldError errors={[fieldState.error]} /></Field>
                  )}/>
                  <Controller name="cost" control={expenseForm.control} render={({field, fieldState}) => (
                    <Field data-invalid={fieldState.invalid}><FieldLabel className="text-xs uppercase text-muted-foreground">Amount ($)</FieldLabel>
                    <Input type="number" step="any" {...field} className="bg-transparent border-muted-foreground/30" /><FieldError errors={[fieldState.error]} /></Field>
                  )}/>
                </div>
                <Controller name="vehicle_id" control={expenseForm.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel className="text-xs uppercase text-muted-foreground">Asset (Optional)</FieldLabel>
                  <Select onValueChange={(val) => field.onChange(val || "")} value={field.value}>
                    <SelectTrigger className="bg-transparent border-muted-foreground/30"><SelectValue placeholder="General Cost" /></SelectTrigger>
                    <SelectContent>{vehicles?.map(v => <SelectItem key={v.id} value={String(v.id)}>V-{v.id}</SelectItem>)}</SelectContent>
                  </Select><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="description" control={expenseForm.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel className="text-xs uppercase text-muted-foreground">Notes</FieldLabel>
                  <Input {...field} className="bg-transparent border-muted-foreground/30" /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Controller name="date" control={expenseForm.control} render={({field, fieldState}) => (
                  <Field data-invalid={fieldState.invalid}><FieldLabel className="text-xs uppercase text-muted-foreground">Date</FieldLabel>
                  <Input type="date" {...field} className="bg-transparent border-muted-foreground/30" /><FieldError errors={[fieldState.error]} /></Field>
                )}/>
                <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white" disabled={expenseMutation.isPending}>Submit Expense</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* LEDGER TABLE */}
      <div className="border border-muted-foreground/20 rounded-md bg-transparent overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-muted-foreground/20 hover:bg-transparent">
              <TableHead className="text-xs uppercase text-muted-foreground">Date</TableHead>
              <TableHead className="text-xs uppercase text-muted-foreground">Type</TableHead>
              <TableHead className="text-xs uppercase text-muted-foreground">Asset</TableHead>
              <TableHead className="text-xs uppercase text-muted-foreground">Description / Volume</TableHead>
              <TableHead className="text-right text-xs uppercase text-muted-foreground">Cost</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {unifiedLedger.map((item:     LedgerItem, i) => (
              <TableRow key={i} className="border-muted-foreground/20 hover:bg-muted/10">
                <TableCell className="font-medium whitespace-nowrap">{item.date}</TableCell>
                <TableCell>
                  <Badge variant={item.ledgerType === 'Fuel' ? 'default' : 'secondary'} className={item.ledgerType === 'Fuel' ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 border-none' : ''}>
                    {item.ledgerType}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">{item.vehicle_id ? `V-${item.vehicle_id}` : 'General'}</TableCell>
                <TableCell className="text-muted-foreground">{item.desc}</TableCell>
                <TableCell className="text-right text-red-400 font-medium">
                  -${item.cost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </TableCell>
              </TableRow>
            ))}
            
            {unifiedLedger.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No financial transactions recorded.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

    </div>
  );
}
export {Route}