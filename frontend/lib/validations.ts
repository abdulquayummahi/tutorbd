import { z } from 'zod';

export const loginSchema = z.object({
    phone: z.string().min(11, "Phone number must be at least 11 digits"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
    fullName: z.string().min(3, "Full name must be at least 3 characters"),
    phone: z.string().min(11, "Phone number must be at least 11 digits"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});