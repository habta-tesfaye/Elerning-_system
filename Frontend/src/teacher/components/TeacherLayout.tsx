
import type { ReactNode } from "react";

import TeacherSidebar from "./TeacherSidebar";
import TeacherNavbar from "./TeacherNavbar";
import "./TeacherLayout.css";

interface TeacherLayoutProps {
    children: ReactNode;
}

function TeacherLayout({ children }: TeacherLayoutProps) {
    return (
        <div className="teacher-layout">

            <TeacherSidebar />

            <div className="teacher-main">

                <TeacherNavbar />

                <main className="teacher-content">
                    {children}
                </main>

            </div>

        </div>
    );
}

export default TeacherLayout;
