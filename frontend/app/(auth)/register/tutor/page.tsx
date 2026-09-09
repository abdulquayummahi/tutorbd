"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "@/lib/axios";
import { useRouter } from "next/navigation";
import Link from "next/link";

const tutorRegistrationSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().regex(/(^(\+8801|8801|01|008801))[1|3-9]{1}(\d){8}$/, "Please enter a valid Bangladeshi phone number"),
  address: z.string().min(5, "Please provide your current address"),
  highestEducation: z.string().min(1, "Please select your highest education level"),
  preferredSubjects: z.string().min(2, "List at least one subject (e.g., Math, Physics)"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type TutorRegistrationFormValues = z.infer<typeof tutorRegistrationSchema>;

export default function TutorRegistrationPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<TutorRegistrationFormValues>({
    resolver: zodResolver(tutorRegistrationSchema),
  });

  const onSubmit = async (data: TutorRegistrationFormValues) => {
    setServerError(null);
    try {
      const response = await apiClient.post("/tutor/register", data);
      if (response.status === 201 || response.status === 200) {
        router.push("/login?registered=true");
      }
    } catch (error: any) {
      setServerError(error.response?.data?.message || "Registration failed. Please check your details.");
    }
  };

  return (
      <div className="w-full max-w-2xl bg-white p-8 border border-slate-200 rounded-xl shadow-sm">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-slate-900">Become a Tutor</h2>
          <p className="text-slate-500 text-sm mt-1">Build your profile to start teaching and earning.</p>
        </div>

        {serverError && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-md text-sm">
              {serverError}
            </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <input
                  type="text"
                  placeholder="e.g. Rakib Hasan"
                  {...register("fullName")}
                  className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.fullName ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
              />
              {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <input
                  type="email"
                  placeholder="rakib@example.com"
                  {...register("email")}
                  className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.email ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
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
              <label className="block text-sm font-medium text-slate-700 mb-1">Highest Education</label>
              <select
                  {...register("highestEducation")}
                  className={`w-full px-3 py-2 bg-white text-slate-900 border rounded-md focus:outline-none focus:ring-2 ${errors.highestEducation ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
              >
                <option value="" className="text-slate-500">Select Qualification</option>
                <option value="HSC" className="text-slate-900">HSC / A-Levels</option>
                <option value="Undergraduate" className="text-slate-900">Undergraduate (Running)</option>
                <option value="Bachelors" className="text-slate-900">Bachelor's Degree</option>
                <option value="Masters" className="text-slate-900">Master's Degree</option>
              </select>
              {errors.highestEducation && <p className="text-red-500 text-xs mt-1">{errors.highestEducation.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Subjects to Teach</label>
            <input
                type="text"
                placeholder="e.g. Mathematics, Physics, English"
                {...register("preferredSubjects")}
                className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.preferredSubjects ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
            />
            {errors.preferredSubjects && <p className="text-red-500 text-xs mt-1">{errors.preferredSubjects.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Current Address</label>
            <input
                type="text"
                placeholder="e.g. Dhanmondi, Dhaka"
                {...register("address")}
                className={`w-full px-3 py-2 bg-white text-slate-900 placeholder-slate-400 border rounded-md focus:outline-none focus:ring-2 ${errors.address ? "border-red-500" : "border-slate-300 focus:ring-blue-200"}`}
            />
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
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

          <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white font-medium py-2.5 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 mt-4">
            {isSubmitting ? "Creating Profile..." : "Register as Tutor"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-slate-600">
          Already have an account? <Link href="/login" className="text-blue-600 font-medium hover:underline">Log in</Link>
        </div>
      </div>
  );
}