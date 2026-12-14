
import { NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    BookOpen,
    ClipboardList,
    FileText,
    GraduationCap,
    Users,
    LogOut,
    BookMarked,
    UserCircle,
    NotebookTabs
} from "lucide-react";

import PlatformBrand from "../../components/PlatformBrand";

import "./TeacherSidebar.css";

function TeacherSidebar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("elearning_token");
        navigate("/login");
    };

    const menuItems = [
        {
            title: "Dashboard",
            path: "/teacher/dashboard",
            icon: <LayoutDashboard size={20} />
        },
        {
            title: "My Courses",
            path: "/teacher/courses",
            icon: <BookOpen size={20} />
        },
        {
            title: "Manage Lessons",
            path: "/teacher/lessons",
            icon: <BookMarked size={20} />
        },
        {
            title: "Assignments",
            path: "/teacher/assignments",
            icon: <ClipboardList size={20} />
        },
        {
            title: "Submissions",
            path: "/teacher/submissions",
            icon: <FileText size={20} />
        },
        {
            title: "Exams",
            path: "/teacher/exams",
            icon: <FileText size={20} />
        },
        {
            title: "Manage Grades",
            path: "/teacher/grades",
            icon: <GraduationCap size={20} />
        },
        {
            title: "My Students",
            path: "/teacher/students",
            icon: <Users size={20} />
        },
        {
            title: "My Profile",
            path: "/teacher/profile",
            icon: <UserCircle size={20} />
        },
        {
            title: "Gradebook",
            path: "/teacher/gradebook",
            icon: <NotebookTabs size={20} />
        }
    ];

    return (
        <aside className="teacher-sidebar">

            <div className="teacher-sidebar-header">
                <div className="teacher-platform-brand">
                    <PlatformBrand />
                </div>

                <h2>Teacher Panel</h2>
                <p>Teacher Workspace</p>
            </div>

            <nav className="teacher-sidebar-menu">
                <p className="teacher-menu-heading">
                    MAIN MENU
                </p>

                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={
                            item.path === "/teacher/dashboard" ||
                            item.path === "/teacher/gradebook"
                        }
                        className={({ isActive }) =>
                            isActive
                                ? "teacher-menu-link active"
                                : "teacher-menu-link"
                        }
                    >
                        {item.icon}
                        <span>{item.title}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="teacher-sidebar-footer">
                <button
                    type="button"
                    className="teacher-logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>

        </aside>
    );
}

export default TeacherSidebar;
