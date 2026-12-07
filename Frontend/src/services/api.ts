
import axios from "axios";

// Create Axios instance
const api = axios.create({
    baseURL: "http://localhost:5000/api",
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach JWT token to protected requests
api.interceptors.request.use((config) => {

    const token = localStorage.getItem("elearning_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default api;
