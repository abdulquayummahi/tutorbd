import axios from "axios";

// Ensure you have NEXT_PUBLIC_API_URL set in your .env.local file
// e.g., NEXT_PUBLIC_API_URL=http://localhost:3001/api
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // Crucial for sending/receiving HTTP-only cookies
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export default apiClient;
