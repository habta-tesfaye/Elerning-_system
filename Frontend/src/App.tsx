import {
    Routes,
    Route,
    Link,
    useNavigate
} from "react-router-dom";

// Dashboard pages
import StudentDashboardPage from "./pages/StudentDashboardPage";
import TeacherDashboardPage from "./pages/TeacherDashboardPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

// Public pages
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import CoursesPage from "./pages/CoursesPage";

// Authentication pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";


function AppContent() {

    const navigate = useNavigate();

    return (
        <div>

            {/* Navigation */}
            <nav>
                <Link to="/">Home</Link>

                <Link to="/about">About</Link>

                <Link to="/contact">Contact</Link>

                <Link to="/login">Login</Link>

                <Link to="/register">Sign Up</Link>
            </nav>


            {/* Application routes */}
            <Routes>

                {/* Home page */}
                <Route
                    path="/"
                    element={<HomePage />}
                />

                {/* About page */}
                <Route
                    path="/about"
                    element={<AboutPage />}
                />

                {/* Contact page */}
                <Route
                    path="/contact"
                    element={<ContactPage />}
                />


                {/* Login page */}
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

                {/* Registration page */}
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


                {/* Student dashboard */}
                <Route
                    path="/student/dashboard"
                    element={<StudentDashboardPage />}
                />

                {/* Teacher dashboard */}
                <Route
                    path="/teacher/dashboard"
                    element={<TeacherDashboardPage />}
                />

                {/* Admin dashboard */}
                <Route
                    path="/admin/dashboard"
                    element={<AdminDashboardPage />}
                />
<Route path="/courses" element={<CoursesPage />} />

                {/* Unknown page */}
                <Route
                    path="*"
                    element={<h1>404 - Page Not Found</h1>}
                />

            </Routes>

        </div>
    );
}


// Main App component
function App() {
    return <AppContent />;
}

export default App;