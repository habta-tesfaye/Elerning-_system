
import { useNavigate } from "react-router-dom";
import "./AdminNavbar.css";

function AdminNavbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("elearning_token");

        navigate("/login");
    };

    return (
        <header className="admin-navbar">

            <div className="admin-navbar-title">
                <h2>Admin Dashboard</h2>
                <p>Welcome to your administration panel</p>
            </div>

            <div className="admin-navbar-actions">

                <span className="admin-navbar-user">
                    Administrator
                </span>

                <button
                    className="admin-logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </div>

        </header>
    );
}

export default AdminNavbar;
