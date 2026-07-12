import { createFileRoute, useNavigate, redirect } from '@tanstack/react-router';
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/axios";
import { useAuthStore } from "@/features/auth/store"; 
import { useState } from 'react';
import { Truck } from 'lucide-react';

const Route = createFileRoute('/login')({
  beforeLoad: () => {
    // If they are already logged in, kick them straight to the dashboard
    if (useAuthStore.getState().isAuthenticated) {
      throw redirect({ to: '/' });
    }
  },
  component: LoginPage,
});

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  rememberMe: z.boolean(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginPage() {
  const navigate = useNavigate();
  const loginFn = useAuthStore((state) => state.login); 
  const [apiError, setApiError] = useState("");

  // 1. Check local storage for a previously saved email
  const savedEmail = localStorage.getItem("transitops_remembered_email") || "";

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { 
      email: savedEmail, 
      password: "", 
      rememberMe: !!savedEmail 
    }
  });

  const mutation = useMutation({
    // Standard OAuth2 Form Data payload for FastAPI
    mutationFn: (values: LoginFormValues) => {
      const formData = new URLSearchParams();
      formData.append("username", values.email);
      formData.append("password", values.password);
      return apiClient.post("/auth/login", formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" }
      });
    },
    onSuccess: (response, variables) => {
      // 2. Handle the "Remember Me" preference on success
      if (variables.rememberMe) {
        localStorage.setItem("transitops_remembered_email", variables.email);
      } else {
        localStorage.removeItem("transitops_remembered_email");
      }

      // Update global auth state and redirect
      loginFn(response.data); 
      navigate({ to: "/" });
    },
    onError: () => {
      setApiError("Invalid credentials. Please check your email and password.");
    }
  });

  const onSubmit = form.handleSubmit((values) => {
    setApiError("");
    mutation.mutate(values);
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      
      <div className="w-full max-w-md space-y-8 bg-card p-8 rounded-xl border border-muted-foreground/20 shadow-2xl">
        
        {/* HEADER */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="p-3 bg-blue-500/10 rounded-full mb-2 border border-blue-500/20">
            <Truck className="h-8 w-8 text-blue-500" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">TransitOps Terminal</h1>
          <p className="text-sm text-muted-foreground">
            Enter your credentials to access the secure dispatch network.
          </p>
        </div>

        {/* ERROR BANNER */}
        {apiError && (
          <div className="p-3 bg-destructive/10 border border-destructive/50 text-destructive text-sm rounded-md font-medium text-center">
            {apiError}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="space-y-4">
            <Controller name="email" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel className="text-xs uppercase text-muted-foreground font-semibold">Email Address</FieldLabel>
                <Input 
                  {...field} 
                  type="email"
                  placeholder="name@example.com" 
                  className="bg-transparent border-muted-foreground/30 h-11"
                  autoComplete="username" // Fixes the DOM warning and triggers password managers!
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />

            <Controller name="password" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel className="text-xs uppercase text-muted-foreground font-semibold">Password</FieldLabel>
                <Input 
                  {...field} 
                  type="password" 
                  placeholder="••••••••" 
                  className="bg-transparent border-muted-foreground/30 h-11"
                  autoComplete="current-password" // Fixes the DOM warning!
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
          </div>

          <div className="flex items-center justify-between">
            <Controller name="rememberMe" control={form.control} render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="remember" 
                  checked={field.value} 
                  onCheckedChange={field.onChange} 
                  className="border-muted-foreground/50 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                />
                <label 
                  htmlFor="remember" 
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Remember me
                </label>
              </div>
            )} />

            <a href="#" className="text-sm text-blue-500 hover:text-blue-400 font-medium transition-colors">
              Lost password?
            </a>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-blue-500 hover:bg-blue-600 text-white h-11 text-base transition-colors"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "Authenticating..." : "Login to Terminal"}
          </Button>
        </form>

      </div>
    </div>
  );
}

export {Route}
