
import axios from "axios";

// Create Axios instance
const api = axios.create({
    baseURL: "http://localhost:5000/api"
});

// Automatically attach JWT token to protected requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("elearning_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // Allow Axios to set the correct content type for FormData
    if (config.data instanceof FormData) {
        config.headers.delete("Content-Type");
    } else if (config.data !== undefined) {
        config.headers.set("Content-Type", "application/json");
    }

    return config;
});

export default api;
