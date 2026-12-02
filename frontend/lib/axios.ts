import axios from "axios";

const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api",
    // Sends the login cookie with every request.
    withCredentials: true,
});

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // A wrong password also answers 401, so leave the login form alone.
        const isLogin = error.config?.url === "/auth/login";
        if (error.response?.status === 401 && !isLogin && typeof window !== "undefined") {
            window.location.href = "/login?session_expired=true";
        }
        return Promise.reject(error);
    }
);

export function errorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        if (!error.response) return "Cannot reach the server. Is the backend running?";
        const message = error.response.data?.message;
        if (typeof message === "string") return message;
    }
    return "Something went wrong. Please try again.";
}

export default apiClient;
