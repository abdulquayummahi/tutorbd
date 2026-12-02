import { z } from "zod";

const phoneSchema = z
    .string()
    .trim()
    .regex(/^(?:\+?88|0088)?01[3-9]\d{8}$/, "Please enter a valid Bangladeshi phone number");

// --- AUTHENTICATION ---
export const loginSchema = z.object({
    identifier: z.string().min(3, "Please enter your Email or Phone number"),
    password: z.string().min(1, "Please enter your password"),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

// --- REGISTRATION ---
export const studentRegistrationSchema = z.object({
    firstName: z.string().min(2, "First name must be at least 2 characters"),
    lastName: z.string().min(2, "Last name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    phone: phoneSchema,
    address: z.string().min(5, "Please provide a complete address"),
    gradeLevel: z.string().min(1, "Please select a grade level"),
});
export type StudentRegistrationFormValues = z.infer<typeof studentRegistrationSchema>;

export const tutorRegistrationSchema = z.object({
    fullName: z.string().min(3, "Full name must be at least 3 characters"),
    email: z.string().email("Please enter a valid email address"),
    phone: phoneSchema,
    address: z.string().min(5, "Please provide your current address"),
    highestEducation: z.string().min(1, "Please select your highest education level"),
    preferredSubjects: z.string().min(2, "List at least one subject (e.g., Math, Physics)"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});
export type TutorRegistrationFormValues = z.infer<typeof tutorRegistrationSchema>;

// --- DASHBOARD ACTIONS ---
export const createTuitionSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters"),
    gradeLevel: z.string().min(1, "Please specify the education level"),
    subjects: z.string().min(3, "Please specify at least one subject"),
    salary: z.number({ error: "Enter a salary" }).int("Use a whole number").min(500, "Salary must be at least 500 BDT"),
    location: z.string().min(5, "Please provide a valid location"),
    daysPerWeek: z.number({ error: "Select the days" }).min(1, "Must be at least 1 day").max(7, "Must be at most 7 days"),
});
export type CreateTuitionFormValues = z.infer<typeof createTuitionSchema>;

export const createStaffSchema = z.object({
    fullName: z.string().min(3, "Name must be at least 3 characters"),
    email: z.string().email("Invalid email format"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z.enum(["admin", "moderator"], { error: "Role is required" }),
});
export type CreateStaffFormValues = z.infer<typeof createStaffSchema>;