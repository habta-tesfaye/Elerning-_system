
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AdminLayout from "../../components/AdminLayout";

import {
    getAdminUserById,
    updateAdminUser,
    type AdminUser
} from "../services/users.service";

import "./EditUserPage.css";

function EditUserPage() {

    const navigate = useNavigate();
    const { id } = useParams();

    const [user, setUser] = useState<AdminUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load selected user
    useEffect(() => {

        const loadUser = async () => {

            try {
                setLoading(true);
                setError("");

                if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
                    setError("Invalid user ID.");
                    return;
                }

                const userData = await getAdminUserById(Number(id));

                setUser(userData);

            } catch (error) {
                console.error("Failed to load user:", error);
                setError("Failed to load user information.");
            } finally {
                setLoading(false);
            }
        };

        void loadUser();

    }, [id]);

    // Handle input changes
    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {

        const { name, value } = event.target;

        setUser((previousUser) => {

            if (!previousUser) return previousUser;

            return {
                ...previousUser,
                [name]: value
            };
        });
    };

    // Update user
    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (!user) return;

        try {

            setSaving(true);
            setError("");

            await updateAdminUser(user.user_id, {
                email: user.email,
                role: user.role,
                status: user.status
            });

            alert("User updated successfully!");

            navigate("/admin/users");

        } catch (error) {

            console.error("Failed to update user:", error);

            setError("Failed to update user. Please try again.");

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <AdminLayout>
                <p>Loading user information...</p>
            </AdminLayout>
        );
    }

    if (error && !user) {
        return (
            <AdminLayout>
                <div className="edit-user-page">
                    <p className="edit-user-error">{error}</p>

                    <button onClick={() => navigate("/admin/users")}>
                        Back to Users
                    </button>
                </div>
            </AdminLayout>
        );
    }

    if (!user) return null;

    return (
        <AdminLayout>

            <div className="edit-user-page">

                <div className="edit-user-header">

                    <div>
                        <h1>Edit User</h1>
                        <p>Update user account information.</p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/admin/users")}
                    >
                        Back to Users
                    </button>

                </div>

                <div className="edit-user-card">

                    <h2>User Information</h2>

                    {error && (
                        <p className="edit-user-error">{error}</p>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="edit-form-group">

                            <label htmlFor="email">Email Address</label>

                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={user.email}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <div className="edit-form-group">

                            <label htmlFor="role">User Role</label>

                            <select
                                id="role"
                                name="role"
                                value={user.role}
                                onChange={handleChange}
                            >
                                <option value="student">Student</option>
                                <option value="teacher">Teacher</option>
                                <option value="admin">Admin</option>
                            </select>

                        </div>

                        <div className="edit-form-group">

                            <label htmlFor="status">Account Status</label>

                            <select
                                id="status"
                                name="status"
                                value={user.status}
                                onChange={handleChange}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="suspended">Suspended</option>
                            </select>

                        </div>

                        <div className="edit-user-actions">

                            <button
                                type="button"
                                onClick={() => navigate("/admin/users")}
                            >
                                Cancel
                            </button>

                            <button type="submit" disabled={saving}>
                                {saving ? "Updating..." : "Update User"}
                            </button>

                        </div>

                    </form>

                </div>

            </div>

        </AdminLayout>
    );
}

export default EditUserPage;
