
import { useEffect, useState } from "react";

import AdminLayout from "../../components/AdminLayout";

import DashboardStats from "../components/DashboardStats";
import UserStatistics from "../components/UserStatistics";

import {
    getAdminDashboard
} from "../services/dashboard.service";

import type {
    AdminDashboardData
} from "../services/dashboard.service";

import "./AdminDashboardPage.css";

function AdminDashboardPage() {

    const [dashboard, setDashboard] =
        useState<AdminDashboardData | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    useEffect(() => {

        const loadDashboard = async () => {

            try {
                const result = await getAdminDashboard();

                setDashboard(result);

            } catch (err) {

                console.error("Dashboard error:", err);

                setError("Unable to load dashboard information.");

            } finally {

                setLoading(false);

            }
        };

        loadDashboard();

    }, []);

    return (
        <AdminLayout>

            <div className="admin-dashboard">

                <h1>Admin Dashboard</h1>

                <p className="admin-dashboard-welcome">
                    Welcome to your E-learning Management System.
                </p>

                {loading && (
                    <p>Loading dashboard...</p>
                )}

                {error && (
                    <p className="admin-dashboard-error">
                        {error}
                    </p>
                )}

                {!loading && !error && dashboard && (
                    <>
                        <DashboardStats data={dashboard} />

                        <UserStatistics data={dashboard} />
                    </>
                )}

            </div>

        </AdminLayout>
    );
}

export default AdminDashboardPage;
