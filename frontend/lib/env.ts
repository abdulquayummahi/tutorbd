import { z } from "zod";

const envSchema = z.object({
    NEXT_PUBLIC_API_URL: z.string().url("Must be a valid URL"),
    NEXT_PUBLIC_PUSHER_KEY: z.string().min(1, "Pusher key is required"),
    NEXT_PUBLIC_PUSHER_CLUSTER: z.string().min(1, "Pusher cluster is required"),
});

// This will crash the app with a helpful error during development if you forget your .env vars!
export const env = envSchema.parse({
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_PUSHER_KEY: process.env.NEXT_PUBLIC_PUSHER_KEY,
    NEXT_PUBLIC_PUSHER_CLUSTER: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
});