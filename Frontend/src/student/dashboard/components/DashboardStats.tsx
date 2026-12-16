
import type { StudentDashboardData } from "../services/dashboard.service";
import "./DashboardStats.css";
interface DashboardStatsProps {
    stats: StudentDashboardData;
}

function DashboardStats({ stats }: DashboardStatsProps) {
    const cards = [
        { title: "Total Courses", value: stats.totalCourses },
        { title: "Completed Courses", value: stats.completedCourses },
        { title: "Total Lessons", value: stats.totalLessons },
        { title: "Pending Assignments", value: stats.pendingAssignments },
        { title: "Submitted Assignments", value: stats.submittedAssignments },
        { title: "Available Exams", value: stats.availableExams },
        { title: "Exam Attempts", value: stats.totalExamAttempts },
        { title: "Graded Courses", value: stats.gradedCourses }
    ];

    return (
        <div className="dashboard-stats">
            {cards.map((card) => (
                <div
                    key={card.title}
                    className="dashboard-stat-card"
                >
                    <h3>{card.title}</h3>
                    <p>{card.value}</p>
                </div>
            ))}
        </div>
    );
}

export default DashboardStats;
