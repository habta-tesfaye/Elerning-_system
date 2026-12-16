
import { NavLink } from "react-router-dom";
import PlatformBrand from "../../components/PlatformBrand";
import "./StudentSidebar.css";

const navigationGroups = [
    {
        title: "MAIN MENU",
        links: [
            {
                label: "Dashboard",
                path: "/student/dashboard",
                icon: "🏠"
            },
            {
                label: "My Courses",
                path: "/student/courses",
                icon: "📚"
            },
            {
                label: "Course Enrollment",
                path: "/student/enrollment",
                icon: "➕"
            },
            {
                label: "My Lessons",
                path: "/student/lessons",
                icon: "📖"
            }
        ]
    },
    {
        title: "LEARNING ACTIVITIES",
        links: [
            {
                label: "Assignments",
                path: "/student/assignments",
                icon: "📝"
            },
            {
                label: "Examinations",
                path: "/student/exams",
                icon: "📋"
            },
            {
                label: "My Grades",
                path: "/student/grades",
                icon: "🎓"
            },
            {
                label: "Certificates",
                path: "/student/certificates",
                icon: "🏆"
            }
        ]
    }
];

function StudentSidebar() {
    return (
        <aside className="student-sidebar">

            {/* Brand */}
            <div className="student-sidebar-header">
                <PlatformBrand />
            </div>

            {/* Navigation */}
            <nav className="student-sidebar-navigation">

                {navigationGroups.map((group) => (
                    <div
                        className="student-nav-group"
                        key={group.title}
                    >
                        <h3 className="student-nav-heading">
                            {group.title}
                        </h3>

                        {group.links.map((link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                end={link.path === "/student/dashboard"}
                                className={({ isActive }) =>
                                    `student-nav-link ${
                                        isActive ? "active" : ""
                                    }`
                                }
                            >
                                <span className="student-nav-icon">
                                    {link.icon}
                                </span>

                                <span className="student-nav-label">
                                    {link.label}
                                </span>

                                <span className="student-nav-indicator" />
                            </NavLink>
                        ))}
                    </div>
                ))}

            </nav>

            {/* Sidebar Footer */}
            <div className="student-sidebar-footer">
                <div className="student-sidebar-footer-icon">
                    💡
                </div>

                <div>
                    <h4>Keep Learning!</h4>
                    <p>Your future starts today.</p>
                </div>
            </div>

        </aside>
    );
}

export default StudentSidebar;
