
import { useNavigate } from "react-router-dom";
import { UserPlus, Users } from "lucide-react";

import AdminLayout from "../../components/AdminLayout";
import UsersTable from "../components/UsersTable";

import "./ManageUsersPage.css";

function ManageUsersPage() {

    const navigate = useNavigate();

    return (
        <AdminLayout>

            <div className="manage-users-page">

                {/* Page Header */}
                <div className="manage-users-header">

                    <div className="manage-users-title">

                        <h1>Manage Users</h1>

                        <p>
                            View, manage, edit, and delete system users.
                        </p>

                    </div>

                    <button
                        className="add-user-button"
                        onClick={() => navigate("/admin/users/create")}
                    >
                        <UserPlus size={18} />
                        Add New User
                    </button>

                </div>

                {/* Users Section */}
                <div className="manage-users-card">

                    <div className="manage-users-card-header">

                        <div className="manage-users-card-title">
                            <Users size={22} />

                            <h2>System Users</h2>
                        </div>

                        <p>
                            Manage all registered students, teachers,
                            and administrators.
                        </p>

                    </div>

                    <UsersTable />

                </div>

            </div>

        </AdminLayout>
    );
}

export default ManageUsersPage;
