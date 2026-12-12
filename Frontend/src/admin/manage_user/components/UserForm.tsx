
import { useState } from "react";
import {
    createAdminUser,
    type CreateUserData
} from "../services/users.service";
import "./UserForm.css";
interface UserFormProps {
    onSuccess: () => void;
}

function UserForm({ onSuccess }: UserFormProps) {

    const [formData, setFormData] = useState<CreateUserData>({
        email: "",
        password: "",
        role: "student"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Handle input changes
    const handleChange = (
        event: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement
        >
    ) => {

        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    // Submit the form
    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        try {

            setLoading(true);
            setError("");

            await createAdminUser(formData);

            alert("User created successfully!");

            setFormData({
                email: "",
                password: "",
                role: "student"
            });

            onSuccess();

        } catch (error) {

            console.error("Create user error:", error);

            setError("Failed to create user. Please check the information.");

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="user-form-container">

            <h2>Create New User</h2>

            {error && (
                <p className="user-form-error">
                    {error}
                </p>
            )}

            <form onSubmit={handleSubmit}>

                <div className="form-group">

                    <label htmlFor="email">
                        Email Address
                    </label>

                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter email address"
                        required
                    />

                </div>

                <div className="form-group">

                    <label htmlFor="password">
                        Password
                    </label>

                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter password"
                        required
                        minLength={6}
                    />

                </div>

                <div className="form-group">

                    <label htmlFor="role">
                        User Role
                    </label>

                    <select
                        id="role"
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                    >

                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Admin</option>

                    </select>

                </div>

                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Creating..." : "Create User"}
                </button>

            </form>

        </div>
    );
}

export default UserForm;
