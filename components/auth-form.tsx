"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Hospital } from "lucide-react";
import { authService } from "@/lib/services/auth";

const contactField = z
  .string()
  .trim()
  .min(1, "Enter your hospital email or phone number.")
  .refine(
    (value) => value.includes("@") ? z.string().email().safeParse(value).success : /^\+?[0-9\s()-]{7,20}$/.test(value),
    "Enter a valid email address or phone number.",
  );

const loginSchema = z.object({
  contact: contactField,
  password: z.string().min(1, "Enter your password."),
});

const signupSchema = z
  .object({
    contact: contactField,
    password: z.string().min(8, "Use at least 8 characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
    hospitalName: z.string().trim().min(2, "Enter the hospital name."),
    hospitalAddress: z.string().trim().min(5, "Enter the hospital address."),
    hospitalPhone: z.string().trim().regex(/^\+?[0-9\s()-]{7,20}$/, "Enter a valid hospital phone number."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type LoginValues = z.infer<typeof loginSchema>;
type SignupValues = z.infer<typeof signupSchema>;

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [notice, setNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const schema = isSignup ? signupSchema : loginSchema;
  const form = useForm<LoginValues | SignupValues>({
    resolver: zodResolver(schema),
    defaultValues: isSignup ? {
      contact: "",
      password: "",
      confirmPassword: "",
      hospitalName: "",
      hospitalAddress: "",
      hospitalPhone: "",
    } : { contact: "", password: "" },
  });

  const fieldError = (name: keyof SignupValues) => {
    const error = form.formState.errors[name as keyof typeof form.formState.errors];
    return typeof error?.message === "string" ? error.message : undefined;
  };

  async function onSubmit(values: LoginValues | SignupValues) {
    setServerError("");
    setNotice("");
    try {
      if (isSignup && "hospitalName" in values) {
        await authService.signUp(values.contact, values.password, {
          hospitalName: values.hospitalName,
          hospitalAddress: values.hospitalAddress,
          hospitalPhone: values.hospitalPhone,
        });
        setNotice("Your account is ready. Check your email or phone if verification is enabled, then log in.");
      } else {
        await authService.signIn(values.contact, values.password);
        const next = new URLSearchParams(window.location.search).get("next");
        router.replace(next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
        router.refresh();
      }
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-[500px]">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Hospital size={26} aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold text-primary">GOLDENROUTE</p>
          <p className="text-xs text-muted">Hospital response network</p>
        </div>
      </div>
      <section className="panel p-6 sm:p-8">
        <p className="text-sm font-semibold text-primary">{isSignup ? "JOIN THE NETWORK" : "STAFF PORTAL"}</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-[28px]">
          {isSignup ? "Register your hospital" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {isSignup
            ? "Set up your hospital profile to receive emergency patient requests."
            : "Log in to review incoming emergency requests and update hospital availability."}
        </p>

        {serverError && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800" role="alert">
            {serverError}
          </div>
        )}
        {notice && (
          <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800" role="status">
            {notice}
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <div>
            <label className="field-label" htmlFor="contact">Hospital email or phone number</label>
            <input id="contact" autoComplete="username" className="field-control" placeholder="name@hospital.org or +1 555 0100" {...form.register("contact")} />
            {fieldError("contact") && <p className="mt-1 text-xs text-red-700">{fieldError("contact")}</p>}
          </div>
          {isSignup && (
            <>
              <div>
                <label className="field-label" htmlFor="hospitalName">Hospital name</label>
                <input id="hospitalName" className="field-control" autoComplete="organization" placeholder="City General Hospital" {...form.register("hospitalName")} />
                {fieldError("hospitalName") && <p className="mt-1 text-xs text-red-700">{fieldError("hospitalName")}</p>}
              </div>
              <div>
                <label className="field-label" htmlFor="hospitalAddress">Hospital address</label>
                <textarea id="hospitalAddress" rows={2} className="field-control resize-y" autoComplete="street-address" placeholder="Street address, city, postal code" {...form.register("hospitalAddress")} />
                {fieldError("hospitalAddress") && <p className="mt-1 text-xs text-red-700">{fieldError("hospitalAddress")}</p>}
              </div>
              <div>
                <label className="field-label" htmlFor="hospitalPhone">Hospital phone number</label>
                <input id="hospitalPhone" className="field-control" type="tel" autoComplete="tel" placeholder="+1 555 0100" {...form.register("hospitalPhone")} />
                {fieldError("hospitalPhone") && <p className="mt-1 text-xs text-red-700">{fieldError("hospitalPhone")}</p>}
              </div>
            </>
          )}
          <div>
            <label className="field-label" htmlFor="password">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isSignup ? "new-password" : "current-password"}
                className="field-control pr-12"
                {...form.register("password")}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-lg text-muted hover:text-ink"
                onClick={() => setShowPassword((show) => !show)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {fieldError("password") && <p className="mt-1 text-xs text-red-700">{fieldError("password")}</p>}
          </div>
          {isSignup && (
            <div>
              <label className="field-label" htmlFor="confirmPassword">Confirm password</label>
              <input id="confirmPassword" type="password" autoComplete="new-password" className="field-control" {...form.register("confirmPassword")} />
              {fieldError("confirmPassword") && <p className="mt-1 text-xs text-red-700">{fieldError("confirmPassword")}</p>}
            </div>
          )}
          <button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {form.formState.isSubmitting ? "Please wait…" : isSignup ? "Create hospital account" : "Log in"}
            {!form.formState.isSubmitting && <ArrowRight size={17} aria-hidden="true" />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {isSignup ? "Already registered? " : "New to GoldenRoute? "}
          <Link className="font-semibold text-primary underline-offset-4 hover:underline" href={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Log in" : "Register your hospital"}
          </Link>
        </p>
      </section>
      <p className="mt-5 text-center text-xs leading-5 text-muted">
        For authorized hospital staff only. Patient information is not stored in this demonstration.
      </p>
    </div>
  );
}
