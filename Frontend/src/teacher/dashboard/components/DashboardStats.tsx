
import type { TeacherDashboardData } from "../services/dashboard.service";

import "./DashboardStats.css";

interface DashboardStatsProps {
    data: TeacherDashboardData;
}

function DashboardStats({ data }: DashboardStatsProps) {

    const statistics = [
        {
            title: "Total Courses",
            value: data.totalCourses,
            icon: "📚",
            color: "blue",
            description: "Courses you manage"
        },
        {
            title: "Published Courses",
            value: data.publishedCourses,
            icon: "🌐",
            color: "green",
            description: "Courses available to students"
        },
        {
            title: "Enrolled Students",
            value: data.enrolledStudents,
            icon: "👨‍🎓",
            color: "purple",
            description: "Students enrolled in your courses"
        },
        {
            title: "Total Lessons",
            value: data.totalLessons,
            icon: "📖",
            color: "orange",
            description: "Learning materials created"
        },
        {
            title: "Total Assignments",
            value: data.totalAssignments,
            icon: "📝",
            color: "pink",
            description: "Assignments created"
        },
        {
            title: "Pending Submissions",
            value: data.pendingSubmissions,
            icon: "⏳",
            color: "red",
            description: "Submissions waiting for review"
        },
        {
            title: "Total Exams",
            value: data.totalExams,
            icon: "📋",
            color: "indigo",
            description: "Exams created"
        }
    ];

    return (
        <section className="teacher-stats-section">

            <div className="teacher-stats-grid">

                {statistics.map((stat) => (

                    <article
                        className={`teacher-stat-card ${stat.color}`}
                        key={stat.title}
                    >

                        <div className="teacher-stat-top">

                            <div className="teacher-stat-icon">
                                {stat.icon}
                            </div>

                            <span className="teacher-stat-number">
                                {stat.value ?? 0}
                            </span>

                        </div>

                        <div className="teacher-stat-info">

                            <h3>{stat.title}</h3>

                            <p>{stat.description}</p>

                        </div>

                    </article>

                ))}

            </div>

        </section>
    );
}

export default DashboardStats;
