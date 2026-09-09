"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "@/lib/axios";
import { useRouter } from "next/navigation";
import Link from "next/link";

const studentRegistrationSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().regex(/(^(\+8801|8801|01|008801))[1|3-9]{1}(\d){8}$/, "Invalid Bangladeshi phone number"),
  address: z.string().min(5, "Please provide a complete address"),
  gradeLevel: z.string().min(1, "Please select a grade level"),
});

type StudentRegistrationFormValues = z.infer<typeof studentRegistrationSchema>;

export default function StudentRegistrationPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<StudentRegistrationFormValues>({
    resolver: zodResolver(studentRegistrationSchema),
  });

  const onSubmit = async (data: StudentRegistrationFormValues) => {
    setServerError(null);
    try {
      const response = await apiClient.post("/student/register", data);
      if (response.status === 201 || response.status === 200) {
        router.push("/login?registered=true");
      }
    } catch (error: any) {
      setServerError(error.response?.data?.message || "Registration failed. Please try again later.");
    }
  };

  return (
      <div className="w-full max-w-md bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-slate-900">Student Registration</h2>
          <p className="text-slate-500 text-sm mt-1">Create your account to find tutors.</p>
        </div>

        {serverError && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-md text-sm">
              {serverError}
            </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
              <input
                  type="text"
                  placeholder="e.g. John"
                  {...register("firstName")}
                  className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.firstName ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
              />
              {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
              <input
                  type="text"
                  placeholder="e.g. Doe"
                  {...register("lastName")}
                  className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.lastName ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
              />
              {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
                type="email"
                placeholder="you@example.com"
                {...register("email")}
                className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.email ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
                type="password"
                placeholder="••••••••"
                {...register("password")}
                className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.password ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
            <input
                type="tel"
                placeholder="01XXXXXXXXX"
                {...register("phone")}
                className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.phone ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
            <input
                type="text"
                placeholder="e.g. 123 Main St, Dhaka"
                {...register("address")}
                className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.address ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
            />
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Current Education Level</label>
            <select
                {...register("gradeLevel")}
                className={`w-full px-3 py-2 bg-white text-slate-900 border rounded-md focus:outline-none focus:ring-2 ${errors.gradeLevel ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
            >
              <option value="" className="text-slate-500">Select Level</option>
              <option value="primary" className="text-slate-900">Primary (Class 1-5)</option>
              <option value="middle" className="text-slate-900">Middle School (Class 6-8)</option>
              <option value="ssc" className="text-slate-900">SSC / O-Levels</option>
              <option value="hsc" className="text-slate-900">HSC / A-Levels</option>
              <option value="university" className="text-slate-900">University</option>
            </select>
            {errors.gradeLevel && <p className="text-red-500 text-xs mt-1">{errors.gradeLevel.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white font-medium py-2.5 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 mt-4">
            {isSubmitting ? "Registering..." : "Create Account"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-slate-600">
          Already have an account? <Link href="/login" className="text-blue-600 font-medium hover:underline">Log in</Link>
        </div>
      </div>
  );
}