
import { useNavigate } from "react-router-dom";

import AdminLayout from "../../components/AdminLayout";
import UserForm from "../components/UserForm";
import "./CreateUserPage.css";
function CreateUserPage() {

    const navigate = useNavigate();

    // Called after successfully creating a user
    const handleSuccess = () => {
        navigate("/admin/users");
    };

    return (
        <AdminLayout>

            <div className="create-user-page">

                <div className="create-user-header">

                    <div>
                        <h1>Create User</h1>

                        <p>
                            Add a new student, teacher, or administrator.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/admin/users")}
                    >
                        Back to Users
                    </button>

                </div>

                <UserForm onSuccess={handleSuccess} />

            </div>

        </AdminLayout>
    );
}

export default CreateUserPage;
