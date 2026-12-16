
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./StudentNavbar.css";

function StudentNavbar() {
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("elearning_token");
        setShowProfileMenu(false);
        navigate("/login");
    };

    return (
        <header className="student-navbar">

            {/* Left Section */}
            <div className="student-navbar-left">
                <div className="student-navbar-title">
                    <h2>Student Portal</h2>
                    <p>Welcome back! Keep learning and growing.</p>
                </div>
            </div>

            {/* Right Section */}
            <div className="student-navbar-right">

                {/* Search */}
                <div className="student-navbar-search">
                    <span>🔍</span>
                    <input
                        type="search"
                        placeholder="Search courses..."
                        aria-label="Search courses"
                    />
                </div>

                {/* Notifications */}
                <button
                    type="button"
                    className="student-notification-button"
                    aria-label="Notifications"
                    title="Notifications"
                >
                    🔔
                    <span className="student-notification-dot" />
                </button>

                {/* Profile */}
                <div className="student-profile-container">

                    <button
                        type="button"
                        className="student-profile-button"
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        aria-expanded={showProfileMenu}
                    >
                        <div className="student-profile-avatar">
                            S
                        </div>

                        <div className="student-profile-info">
                            <strong>Student</strong>
                            <span>Student Account</span>
                        </div>

                        <span className="student-profile-arrow">
                            {showProfileMenu ? "▲" : "▼"}
                        </span>
                    </button>

                    {showProfileMenu && (
                        <div className="student-profile-dropdown">

                            <Link
                                to="/student/dashboard"
                                onClick={() => setShowProfileMenu(false)}
                            >
                                🏠 Dashboard
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                            >
                                ↪ Logout
                            </button>

                        </div>
                    )}

                </div>

            </div>

        </header>
    );
}

export default StudentNavbar;
