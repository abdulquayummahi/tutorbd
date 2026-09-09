"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "@/lib/axios";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { studentRegistrationSchema, type StudentRegistrationFormValues } from "@/lib/validations";

// Import our new reusable components!
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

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

  // Define options for our reusable Select component
  const gradeOptions = [
    { value: "primary", label: "Primary (Class 1-5)" },
    { value: "middle", label: "Middle School (Class 6-8)" },
    { value: "ssc", label: "SSC / O-Levels" },
    { value: "hsc", label: "HSC / A-Levels" },
    { value: "university", label: "University" },
  ];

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

        {/* Look how clean the form is now! */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
                label="First Name"
                placeholder="e.g. John"
                error={errors.firstName?.message}
                {...register("firstName")}
            />
            <Input
                label="Last Name"
                placeholder="e.g. Doe"
                error={errors.lastName?.message}
                {...register("lastName")}
            />
          </div>

          <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email")}
          />

          <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register("password")}
          />

          <Input
              label="Phone Number"
              type="tel"
              placeholder="01XXXXXXXXX"
              error={errors.phone?.message}
              {...register("phone")}
          />

          <Input
              label="Address"
              type="text"
              placeholder="e.g. 123 Main St, Dhaka"
              error={errors.address?.message}
              {...register("address")}
          />

          <Select
              label="Current Education Level"
              placeholder="Select Level"
              options={gradeOptions}
              error={errors.gradeLevel?.message}
              {...register("gradeLevel")}
          />

          <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white font-medium py-2.5 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 mt-4"
          >
            {isSubmitting ? "Registering..." : "Create Account"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-slate-600">
          Already have an account? <Link href="/login" className="text-blue-600 font-medium hover:underline">Log in</Link>
        </div>
      </div>
  );
}