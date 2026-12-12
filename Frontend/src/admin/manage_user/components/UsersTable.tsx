
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Pencil, Trash2, RefreshCw } from "lucide-react";

import {
    getAdminUsers,
    deleteAdminUser,
    type AdminUser
} from "../services/users.service";

import UserStatus from "./UserStatus";

function UsersTable() {

    const navigate = useNavigate();

    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load all users
    const loadUsers = async () => {

        try {
            setLoading(true);
            setError("");

            const response = await getAdminUsers();

            setUsers(response.data);

        } catch (error) {

            console.error("Failed to load users:", error);

            setError("Failed to load users. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    // Load users when component opens
    useEffect(() => {
        void loadUsers();
    }, []);

    // Delete user
    const handleDelete = async (userId: number) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this user?"
        );

        if (!confirmed) return;

        try {

            await deleteAdminUser(userId);

            setUsers((previousUsers) =>
                previousUsers.filter(
                    (user) => user.user_id !== userId
                )
            );

            alert("User deleted successfully!");

        } catch (error) {

            console.error("Failed to delete user:", error);

            alert("Failed to delete user.");

        }
    };

    if (loading) {
        return <p>Loading users...</p>;
    }

    if (error) {
        return (
            <div>
                <p>{error}</p>
                <button onClick={() => void loadUsers()}>
                    Try Again
                </button>
            </div>
        );
    }

    return (

        <div className="users-table-container">

            <div className="users-table-header">

                <h2>All Users</h2>

                <button onClick={() => void loadUsers()}>
                    <RefreshCw size={16} />
                    Refresh
                </button>

            </div>

            <div className="users-table-wrapper">

                <table className="users-table">

                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Created Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {users.length === 0 ? (

                            <tr>
                                <td colSpan={6}>No users found.</td>
                            </tr>

                        ) : (

                            users.map((user) => (

                                <tr key={user.user_id}>

                                    <td>{user.user_id}</td>

                                    <td>{user.email}</td>

                                    <td>
                                        <span className={`role-badge ${user.role}`}>
                                            {user.role}
                                        </span>
                                    </td>

                                    <td>
                                        <UserStatus status={user.status} />
                                    </td>

                                    <td>
                                        {new Date(
                                            user.created_at
                                        ).toLocaleDateString()}
                                    </td>

                                    <td>

                                        <div className="user-actions">

                                            <button
                                                title="Edit user"
                                                onClick={() =>
                                                    navigate(
                                                        `/admin/users/edit/${user.user_id}`
                                                    )
                                                }
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                title="Delete user"
                                                onClick={() =>
                                                    void handleDelete(user.user_id)
                                                }
                                            >
                                                <Trash2 size={16} />
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default UsersTable;
