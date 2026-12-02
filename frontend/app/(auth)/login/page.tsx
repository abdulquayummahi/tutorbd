"use client";

import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient, { errorMessage } from "@/lib/axios";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { loginSchema, type LoginFormValues } from "@/lib/validations";
import { Input } from "@/components/ui/Input";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNewlyRegistered = searchParams.get("registered");
  const isExpired = searchParams.get("session_expired");
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setServerError(null);
    try {
      const isEmail = data.identifier.includes("@");
      const loginPayload = {
        ...(isEmail ? { email: data.identifier } : { phone: data.identifier }),
        password: data.password,
      };

      const response = await apiClient.post(`/auth/login`, loginPayload);

      if (response.status === 200) {
        const userRole = response.data?.user?.role || response.data?.role;
        if (userRole) {
          router.push(`/${userRole}/dashboard`);
          router.refresh();
        } else {
          setServerError("Authentication successful, but user role is missing.");
        }
      }
    } catch (error) {
      setServerError(errorMessage(error));
    }
  };

  return (
      <div className="w-full max-w-md bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-slate-900">Welcome Back</h2>
          <p className="text-slate-500 text-sm mt-1">Log in to your TutorBD account</p>
        </div>

        {isNewlyRegistered && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded-md text-sm text-center font-medium">
              Registration successful! Please log in.
            </div>
        )}

        {isExpired && !serverError && (
            <div className="mb-4 p-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-md text-sm text-center">
              Please log in to continue.
            </div>
        )}

        {serverError && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-md text-sm">
              {serverError}
            </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
              label="Email or Phone Number"
              placeholder="you@example.com or 01XXXXXXXXX"
              error={errors.identifier?.message}
              {...register("identifier")}
          />

          <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register("password")}
          />

          <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white font-medium py-2.5 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 mt-2"
          >
            {isSubmitting ? "Verifying..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm flex flex-col space-y-2">
          <span className="text-slate-600">Don&apos;t have an account?</span>
          <div className="flex justify-center space-x-4">
            <Link href="/register/student" className="text-blue-600 font-medium hover:underline">Register as Student</Link>
            <span className="text-slate-300">|</span>
            <Link href="/register/tutor" className="text-blue-600 font-medium hover:underline">Register as Tutor</Link>
          </div>
        </div>
      </div>
  );
}

// Next.js needs Suspense around anything that reads the URL.
export default function UnifiedLoginPage() {
  return (
      <Suspense>
        <LoginForm />
      </Suspense>
  );
}
