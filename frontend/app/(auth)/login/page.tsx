"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "@/lib/axios";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const loginSchema = z.object({
  identifier: z.string().min(3, "Please enter your Email or Phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function UnifiedLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNewlyRegistered = searchParams.get("registered");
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
    } catch (error: any) {
      setServerError(error.response?.data?.message || "Invalid credentials. Please try again.");
    }
  };

  return (
      /* Removed mt-10 so it centers properly in the AuthLayout */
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

        {serverError && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-md text-sm">
              {serverError}
            </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email or Phone Number</label>
            <input
                type="text"
                placeholder="you@example.com or 01XXXXXXXXX"
                {...register("identifier")}
                className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.identifier ? "border-red-500 focus:ring-red-200" : "border-slate-300 focus:ring-blue-200"
                }`}
            />
            {errors.identifier && <p className="text-red-500 text-xs mt-1">{errors.identifier.message}</p>}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-slate-700">Password</label>
              <a href="#" className="text-xs text-blue-600 hover:underline">Forgot password?</a>
            </div>
            <input
                type="password"
                placeholder="••••••••"
                {...register("password")}
                className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${
                    errors.password ? "border-red-500 focus:ring-red-200" : "border-slate-300 focus:ring-blue-200"
                }`}
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white font-medium py-2.5 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 mt-2"
          >
            {isSubmitting ? "Verifying..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm flex flex-col space-y-2">
          <span className="text-slate-600">Don't have an account?</span>
          <div className="flex justify-center space-x-4">
            <Link href="/register/student" className="text-blue-600 font-medium hover:underline">Register as Student</Link>
            <span className="text-slate-300">|</span>
            <Link href="/register/tutor" className="text-blue-600 font-medium hover:underline">Register as Tutor</Link>
          </div>
        </div>
      </div>
  );
}