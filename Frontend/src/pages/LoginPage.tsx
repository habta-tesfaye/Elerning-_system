import { useState } from "react";
import api from "../services/api";
import type { LoginData, AuthResponse } from "../types/auth.types";

interface LoginPageProps {
    onSwitchToRegister: () => void;
}

function LoginPage({ onSwitchToRegister }: LoginPageProps) {

    // Store email and password
    const [formData, setFormData] = useState<LoginData>({
        email: "",
        password: ""
    });

    // Store response message
    const [message, setMessage] = useState("");

    // Track loading state
    const [loading, setLoading] = useState(false);

    // Handle input changes
    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    // Handle login submission
    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            const response = await api.post<AuthResponse>(
                "/auth/login",
                formData
            );

            // Save JWT token
            localStorage.setItem(
                "elearning_token",
                response.data.token
            );

            setMessage("Login successful!");

            console.log("Logged-in user:", response.data.user);

        } catch (error: unknown) {
            if (error && typeof error === "object" && "response" in error) {
                const response = error.response as {
                    data?: { message?: string };
                };

                setMessage(response.data?.message || "Login failed");
            } else {
                setMessage("Login failed. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">

            <form className="auth-form" onSubmit={handleSubmit}>

                <h2>Welcome Back</h2>

                <p>Login to your E-Learning account</p>

                {/* Email */}
                <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                {/* Password */}
                <input
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />

                {/* Login button */}
                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

                {/* Switch to registration */}
                <p className="signup-text">
                    Don't have an account?

                    <button
                        type="button"
                        className="signup-link"
                        onClick={onSwitchToRegister}
                    >
                        Sign up
                    </button>
                </p>

                {/* Response message */}
                {message && <p>{message}</p>}

            </form>
        </div>
    );
}

export default LoginPage;