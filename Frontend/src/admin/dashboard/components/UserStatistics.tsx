
import type { AdminDashboardData } from "../services/dashboard.service";

import "./UserStatistics.css";

interface UserStatisticsProps {
    data: AdminDashboardData;
}

function UserStatistics({ data }: UserStatisticsProps) {

    const users = [
        {
            role: "Students",
            count: data.students
        },
        {
            role: "Teachers",
            count: data.teachers
        },
        {
            role: "Administrators",
            count: data.admins
        }
    ];

    return (
        <section className="user-statistics">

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

            </div>

        </section>
    );
}

export default UserStatistics;
