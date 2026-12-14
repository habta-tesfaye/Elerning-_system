
import type { AdminDashboardData } from "../services/dashboard.service";

import "./UserStatistics.css";

interface UserStatisticsProps {
    data: AdminDashboardData;
}

function UserStatistics({ data }: UserStatisticsProps) {

 const users = [
    {
        role: "Students",
        count: data.totalStudents,
        color: "#2563eb"
    },
    {
        role: "Teachers",
        count: data.totalTeachers,
         color: "#16a34a"
    },
    {
        role: "Administrators",
        count: data.totalAdmins,
        color: "#f59e0b"
    }
];
  // Calculate total users by role
const totalRoleUsers = users.reduce(
    (total, user) => total + user.count,
    0
);

// Find the highest user count for the bar chart
const maxCount = Math.max(
    ...users.map((user) => user.count),
    1
);

// Prepare pie chart percentages
let currentPercentage = 0;

const pieGradient = totalRoleUsers > 0
    ? `conic-gradient(${users.map((user) => {
        const start = currentPercentage;

        currentPercentage += (user.count / totalRoleUsers) * 100;

        return `${user.color} ${start}% ${currentPercentage}%`;
    }).join(", ")})`
    : "#e2e8f0";

// Calculate active user percentage
const activePercentage = data.totalUsers > 0
    ? (data.activeUsers / data.totalUsers) * 100
    : 0;



    return (
        <section className="user-statistics">
{/*
            <h2>User Statistics</h2>

            <div className="user-statistics-list">

                {users.map((user) => (
                    <div
                        className="user-statistics-item"
                        key={user.role}
                    >
                        <span>{user.role}</span>

                        <strong>{user.count}</strong>
                    </div>
                ))}

            </div>*/}



             <h2>User Statistics</h2>
            {/* Charts Section */}

<div className="user-statistics-charts">

    {/* Pie Chart */}
    <div className="user-chart-card">
        <h3>User Distribution (Pie Chart)</h3>

        <div
            className="user-pie-chart"
            style={{ background: pieGradient }}
        >
            <div className="user-pie-chart-center">
                <strong>{totalRoleUsers}</strong>
                <span>Total Users</span>
            </div>
        </div>

        <div className="user-chart-legend">
            {users.map((user) => (
                <div
                    className="user-chart-legend-item"
                    key={user.role}
                >
                    <div className="user-chart-legend-label">
                        <span
                            className="user-chart-color"
                            style={{ backgroundColor: user.color }}
                        />
                        <span>{user.role}</span>
                    </div>

                    <strong>{user.count}</strong>
                </div>
            ))}
        </div>
    </div>

    {/* Bar Chart */}
    <div className="user-chart-card">
        <h3>User Comparison (Bar Chart)</h3>

        <div className="user-bar-chart">
            {users.map((user) => (
                <div className="user-bar-item" key={user.role}>

                    <div className="user-bar-label">
                        <span>{user.role}</span>
                        <strong>{user.count}</strong>
                    </div>

                    <div className="user-bar-track">
                        <div
                            className="user-bar-fill"
                            style={{
                                width: `${(user.count / maxCount) * 100}%`,
                                backgroundColor: user.color
                            }}
                        />
                    </div>

                </div>
            ))}
        </div>
    </div>

    {/* Active Users Circle */}
    <div className="user-chart-card">
        <h3>Active Users</h3>

        <div
            className="user-active-circle"
            style={{
                background: `conic-gradient(#16a34a ${activePercentage}%, #e2e8f0 ${activePercentage}%)`
            }}
        >
            <div className="user-active-circle-inner">
                <strong>{activePercentage.toFixed(1)}%</strong>
                <span>Active</span>
            </div>
        </div>

        <p style={{ textAlign: "center" }}>
            {data.activeUsers} Active Users / {data.totalUsers} Total Users
        </p>
    </div>

</div>

        </section>
    );
}

export default UserStatistics;
