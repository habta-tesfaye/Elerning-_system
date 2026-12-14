
import { NavLink } from "react-router-dom";
import PlatformBrand from "../../components/PlatformBrand";
import {
    LayoutDashboard,
    Users,
    UserPlus,
    Settings,
    Home,
    GraduationCap,
    BookOpen,
    Book
} from "lucide-react";

import "./AdminSidebar.css";

function AdminSidebar() {
    return (
        <aside className="admin-sidebar">
   
<div className="admin-sidebar-header">
    {/* Admin Panel Heading */}
    <div className="admin-panel-title">
        <h2>Admin Panel</h2>
    </div>

    {/* Dynamic Platform Logo and Website Name */}
    <PlatformBrand />

</div>


           {/* <div className="admin-sidebar-header">
                <div className="admin-logo">
                    <LayoutDashboard size={28} />
                </div>

                <div>
                    <h2>Admin Panel</h2>
                    <span>E-Learning System</span>
                </div>
            </div>
*/}
            <div className="admin-sidebar-divider"></div>

            <nav className="admin-sidebar-nav">

                <p className="admin-menu-title">
                    MAIN MENU
                </p>

                <NavLink
                    to="/admin/dashboard"
                    className={({ isActive }) =>
                        isActive ? "admin-nav-link active" : "admin-nav-link"
                    }
                >
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                </NavLink>

                <NavLink
                    to="/admin/users"
                    end
                    className={({ isActive }) =>
                        isActive ? "admin-nav-link active" : "admin-nav-link"
                    }
                >
                    
                    <Users size={20} />
                    <span>Manage Users</span>
                </NavLink>

                <NavLink
                    to="/admin/users/create"
                    className={({ isActive }) =>
                        isActive ? "admin-nav-link active" : "admin-nav-link"
                    }
                >
                    <UserPlus size={20} />
                    <span>Create User</span>
                    
                </NavLink>
                <NavLink
    to="/admin/students"
    className={({ isActive }) =>
        isActive ? "admin-nav-link active" : "admin-nav-link"
    }
>
    <GraduationCap size={20} />
    <span>Student Management</span>
</NavLink>

<NavLink
    to="/admin/teachers"
    className={({ isActive }) =>
        isActive ? "admin-nav-link active" : "admin-nav-link"
    }
>
    <Users size={20} />
    <span>Teacher Management</span>
</NavLink>

<NavLink
    to="/admin/courses"
    className={({ isActive }) =>
        isActive ? "admin-nav-link active" : "admin-nav-link"
    }
>
    <BookOpen size={20} />
    <span>Course Management</span>
</NavLink>

<NavLink
    to="/admin/lessons"
    className={({ isActive }) =>
        isActive ? "admin-nav-link active" : "admin-nav-link"
    }
>
    <Book size={20} />
    <span>Lesson Management</span>
</NavLink>
                <p className="admin-menu-title admin-menu-secondary">
                    SYSTEM
                </p>

                <NavLink
                    to="/admin/settings"
                    className={({ isActive }) =>
                        isActive ? "admin-nav-link active" : "admin-nav-link"
                    }
                >
                    <Settings size={20} />
                    <span>System Settings</span>
                </NavLink>

                <NavLink
                    to="/"
                    className="admin-nav-link"
                >
                    <Home size={20} />
                    <span>Back to Home</span>
                </NavLink>

            </nav>

            <div className="admin-sidebar-footer">
                <p>Admin Dashboard</p>
                <span>Management System</span>
            </div>

        </aside>
    );
}

export default AdminSidebar;
