
import { useEffect, useState } from "react";

import TeacherLayout from "../../components/TeacherLayout";

import DashboardStats from "../components/DashboardStats";
import CourseStatistics from "../components/CourseStatistics";

import {
    getTeacherDashboard
} from "../services/dashboard.service";

import type {
    TeacherDashboardData
} from "../services/dashboard.service";

import "./TeacherDashboardPage.css";

function TeacherDashboardPage() {

    const [dashboard, setDashboard] =
        useState<TeacherDashboardData | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {

        const loadDashboard = async () => {

            try {

                setLoading(true);
                setError("");

                const result = await getTeacherDashboard();

                setDashboard(result);

            } catch (err) {

                console.error("Teacher dashboard error:", err);

                setError("Failed to load dashboard information.");

            } finally {

                setLoading(false);

            }
        };

        void loadDashboard();

    }, []);

    return (
        <TeacherLayout>

            <main className="teacher-dashboard">

                {/* Welcome Section */}
                <section className="teacher-dashboard-welcome">

                    <div className="teacher-welcome-content">

                        <span className="teacher-dashboard-label">
                            TEACHER WORKSPACE
                        </span>

                        <h1>Welcome to Your Dashboard</h1>

                        <p>
                            Manage your courses, support your students,
                            track academic progress, and organize your
                            teaching activities in one place.
                        </p>

                    </div>

                    <div className="teacher-welcome-icon">
                        🎓
                    </div>

                </section>

                {/* Dashboard Heading */}
                <section className="teacher-dashboard-heading">

                    <div>
                        <h2>Dashboard Overview</h2>

                        <p>
                            Here is an overview of your teaching activities.
                        </p>
                    </div>

                </section>

                {/* Loading */}
                {loading && (
                    <div className="teacher-dashboard-message">
                        <div className="teacher-loader"></div>

                        <p>Loading dashboard information...</p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="teacher-dashboard-error">
                        {error}
                    </div>
                )}

                {/* Dashboard Content */}
                {!loading && !error && dashboard && (

                    <div className="teacher-dashboard-content">

                        <DashboardStats data={dashboard} />

                        <section className="teacher-course-statistics">

                            <div className="teacher-section-heading">

                                <div>
                                    <h2>Course Statistics</h2>

                                    <p>
                                        Review your course and student statistics.
                                    </p>
                                </div>

                            </div>

                            <CourseStatistics data={dashboard} />

                        </section>

                    </div>

                )}

            </main>

        </TeacherLayout>
    );
}

export default TeacherDashboardPage;
