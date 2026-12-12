import { useState } from "react";
// import "../components/AuthForm.css";
import api from "../services/api";
import type { RegisterData } from "../types/auth.types";
import "./RegisterPage.css";
interface RegisterPageProps {
    onSwitchToLogin: () => void;
}
function RegisterPage({ onSwitchToLogin }: RegisterPageProps) {
    const [formData, setFormData] = useState<RegisterData>({
        fullName: "",
        email: "",
        password: "",
        role: "student"
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            const response = await api.post(
                "/auth/register",
                formData
            );

            setMessage(response.data.message);

        } catch (error: any) {
            setMessage(
                error.response?.data?.message || "Registration failed"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">
            <form className="auth-form" onSubmit={handleSubmit}>
                <h2>Create Account</h2>

                <input
                    type="text"
                    name="fullName"
                    placeholder="Full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                />

                <input
                    type="email"
                    name="email"
                    placeholder="Email address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />

                <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                </select>

                <button type="submit" disabled={loading}>
                    {loading ? "Registering..." : "Register"}
                </button>
<p className="signup-text">
    Already have an account?

    <button
        type="button"
        className="signup-link"
        onClick={onSwitchToLogin}
    >
        Login
    </button>
</p>
                {message && <p>{message}</p>}
            </form>
        </div>
    );
}

export default RegisterPage;
