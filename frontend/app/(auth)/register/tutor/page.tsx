"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "@/lib/axios";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { tutorRegistrationSchema, type TutorRegistrationFormValues } from "@/lib/validations";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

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

  const educationOptions = [
    { value: "HSC", label: "HSC / A-Levels" },
    { value: "Undergraduate", label: "Undergraduate (Running)" },
    { value: "Bachelors", label: "Bachelor's Degree" },
    { value: "Masters", label: "Master's Degree" },
  ];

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
            <Input label="Full Name" placeholder="e.g. Rakib Hasan" error={errors.fullName?.message} {...register("fullName")} />
            <Input label="Email Address" type="email" placeholder="rakib@example.com" error={errors.email?.message} {...register("email")} />
            <Input label="Phone Number" type="tel" placeholder="01XXXXXXXXX" error={errors.phone?.message} {...register("phone")} />
            <Select label="Highest Education" placeholder="Select Qualification" options={educationOptions} error={errors.highestEducation?.message} {...register("highestEducation")} />
          </div>

          <Input label="Preferred Subjects to Teach" placeholder="e.g. Mathematics, Physics, English" error={errors.preferredSubjects?.message} {...register("preferredSubjects")} />
          <Input label="Current Address" placeholder="e.g. Dhanmondi, Dhaka" error={errors.address?.message} {...register("address")} />
          <Input label="Password" type="password" placeholder="••••••••" error={errors.password?.message} {...register("password")} />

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