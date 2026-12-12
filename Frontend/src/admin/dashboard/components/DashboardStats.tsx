
import type { AdminDashboardData } from "../services/dashboard.service";
import "./DashboardStats.css";

interface DashboardStatsProps {
    data: AdminDashboardData;
}

function DashboardStats({ data }: DashboardStatsProps) {

    const statistics = [
        {
            title: "Total Users",
            value: data.totalUsers
        },
        {
            title: "Students",
            value: data.students
        },
        {
            title: "Teachers",
            value: data.teachers
        },
        {
            title: "Administrators",
            value: data.admins
        },
        {
            title: "Active Users",
            value: data.active
        }
    ];

    return (
        <div className="dashboard-stats">

            {statistics.map((item) => (
                <div
                    className="dashboard-stat-card"
                    key={item.title}
                >
                    <h3>{item.title}</h3>

                    <p>{item.value}</p>
                </div>
            ))}

        </div>
    );
}

export default DashboardStats;
