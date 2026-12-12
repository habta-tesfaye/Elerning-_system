
import {
    Routes,
    Route,
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import "./App.css";

// Admin Pages (import all exports from admin/index.tsx)
import * as Admin from "./admin";

// Teacher Dashboard
//import * from "./teacher";

// Student Dashboard
//import { StudentDashboardPage } from "./student";

// Public Pages
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import CoursesPage from "./pages/CoursesPage";

// Authentication Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function AppContent() {

    const navigate = useNavigate();
    const location = useLocation();

    // Check whether current page is a dashboard
    const isDashboard =
        location.pathname.startsWith("/admin") ||
        location.pathname.startsWith("/teacher") ||
        location.pathname.startsWith("/student");

    return (
        <div className="app">

            {/* Public Navigation Bar */}
            {!isDashboard && (
                <nav className="public-nav">

                    <div className="nav-logo">
                        <Link to="/">E-Learning</Link>
                    </div>

                    <div className="public-nav-links">
                        <Link to="/">Home</Link>
                        <Link to="/about">About</Link>
                        <Link to="/courses">Courses</Link>
                        <Link to="/contact">Contact</Link>
                    </div>

                    <div className="nav-auth-links">

                        <Link to="/login" className="nav-login">
                            Login
                        </Link>

                        <Link to="/register" className="nav-register">
                            Sign Up
                        </Link>

                    </div>

                </nav>
            )}

            {/* Application Routes */}
            <Routes>

                {/* Public Pages */}
                <Route
                    path="/"
                    element={<HomePage />}
                />

                <Route
                    path="/about"
                    element={<AboutPage />}
                />

                <Route
                    path="/contact"
                    element={<ContactPage />}
                />

                <Route
                    path="/courses"
                    element={<CoursesPage />}
                />

                {/* Authentication Pages */}
                <Route
                    path="/login"
                    element={
                        <LoginPage
                            onSwitchToRegister={() =>
                                navigate("/register")
                            }
                        />
                    }
                />

                <Route
                    path="/register"
                    element={
                        <RegisterPage
                            onSwitchToLogin={() =>
                                navigate("/login")
                            }
                        />
                    }
                />

                {/* Admin Pages */}
                <Route
                    path="/admin/dashboard"
                    element={<Admin.AdminDashboardPage />}
                />

                <Route
                    path="/admin/users"
                    element={<Admin.ManageUsersPage />}
                />

                <Route
                    path="/admin/users/create"
                    element={<Admin.CreateUserPage />}
                />

                <Route
                    path="/admin/users/edit/:id"
                    element={<Admin.EditUserPage />}
                />
                <Route
    path="/admin/settings"
    element={<Admin.SettingsPage />}
/>
                

                
                {/* 404 Page */}
                <Route
                    path="*"
                    element={<h1>404 - Page Not Found</h1>}
                />

            </Routes>

        </div>
    );
}

function App() {
    return <AppContent />;
}

export default App;
