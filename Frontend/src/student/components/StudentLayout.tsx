
import type { ReactNode } from "react";

import StudentSidebar from "./StudentSidebar";
import StudentNavbar from "./StudentNavbar";

import "./StudentLayout.css";

interface StudentLayoutProps {
    children: ReactNode;
}

function StudentLayout({ children }: StudentLayoutProps) {
    return (
        <div className="student-layout">

            <StudentSidebar />

            <div className="student-main">

                <StudentNavbar />

                <main className="student-content">
                    {children}
                </main>

                <footer className="student-footer">
                    <p>
                        © {new Date().getFullYear()} E-Learning Management System.
                        All rights reserved.
                    </p>
                </footer>

            </div>

        </div>
    );
}

export default StudentLayout;
