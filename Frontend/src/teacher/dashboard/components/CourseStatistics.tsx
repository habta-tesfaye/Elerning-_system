
import type { TeacherDashboardData } from "../services/dashboard.service";

import "./CourseStatistics.css";

interface CourseStatisticsProps {
    data: TeacherDashboardData;
}

function CourseStatistics({ data }: CourseStatisticsProps) {

    const totalCourses = data.totalCourses;
    const publishedCourses = Math.min(
        data.publishedCourses,
        totalCourses
    );

    const unpublishedCourses = Math.max(
        totalCourses - publishedCourses,
        0
    );

    const publishingPercentage = totalCourses > 0
        ? Math.round((publishedCourses / totalCourses) * 100)
        : 0;

    const statistics = [
        {
            title: "Total Courses",
            value: data.totalCourses,
            color: "#2563eb"
        },
        {
            title: "Published Courses",
            value: data.publishedCourses,
            color: "#10b981"
        },
        {
            title: "Enrolled Students",
            value: data.enrolledStudents,
            color: "#8b5cf6"
        }
    ];

    const maximumValue = Math.max(
        ...statistics.map((item) => item.value),
        1
    );

    const pieStyle = {
        background: totalCourses > 0
            ? `conic-gradient(#10b981 0% ${publishingPercentage}%, #e2e8f0 ${publishingPercentage}% 100%)`
            : "#e2e8f0"
    };

    return (
        <section className="course-statistics">

            <div className="course-statistics-header">
                <div>
                    <h2>Course Statistics</h2>
                    <p>Analyze your courses and student enrollment.</p>
                </div>
            </div>

            {/* Statistics Summary */}
            <div className="course-summary-cards">

                {statistics.map((item) => (
                    <div className="course-summary-card" key={item.title}>

                        <span
                            className="course-summary-dot"
                            style={{ backgroundColor: item.color }}
                        />

                        <div>
                            <p>{item.title}</p>
                            <h3>{item.value}</h3>
                        </div>

                    </div>
                ))}

            </div>

            {/* Charts */}
            <div className="course-charts-grid">

                {/* Pie Chart */}
                <div className="course-chart-card">

                    <h3>Course Publication</h3>
                    <p className="course-chart-description">
                        Published and unpublished courses
                    </p>

                    <div className="course-pie-container">

                        <div
                            className="course-pie-chart"
                            style={pieStyle}
                        >
                            <div className="course-pie-center">
                                <strong>{totalCourses}</strong>
                                <span>Total Courses</span>
                            </div>
                        </div>

                    </div>

                    <div className="course-chart-legend">

                        <div>
                            <span className="legend-dot published-dot" />
                            <span>Published</span>
                            <strong>{publishedCourses}</strong>
                        </div>

                        <div>
                            <span className="legend-dot unpublished-dot" />
                            <span>Unpublished</span>
                            <strong>{unpublishedCourses}</strong>
                        </div>

                    </div>

                </div>

                {/* Bar Graph */}
                <div className="course-chart-card">

                    <h3>Teaching Overview</h3>
                    <p className="course-chart-description">
                        Comparison of your teaching activities
                    </p>

                    <div className="course-bar-chart">

                        {statistics.map((item) => {

                            const barWidth =
                                (item.value / maximumValue) * 100;

                            return (
                                <div
                                    className="course-bar-item"
                                    key={item.title}
                                >

                                    <div className="course-bar-label">
                                        <span>{item.title}</span>
                                        <strong>{item.value}</strong>
                                    </div>

                                    <div className="course-bar-track">
                                        <div
                                            className="course-bar-fill"
                                            style={{
                                                width: `${barWidth}%`,
                                                backgroundColor: item.color
                                            }}
                                        />
                                    </div>

                                </div>
                            );
                        })}

                    </div>

                </div>

                {/* Circular Progress */}
                <div className="course-chart-card course-progress-card">

                    <h3>Publishing Progress</h3>
                    <p className="course-chart-description">
                        Percentage of courses published
                    </p>

                    <div
                        className="course-progress-circle"
                        style={{
                            background: `conic-gradient(#2563eb 0% ${publishingPercentage}%, #e2e8f0 ${publishingPercentage}% 100%)`
                        }}
                    >
                        <div className="course-progress-center">
                            <strong>{publishingPercentage}%</strong>
                            <span>Published</span>
                        </div>
                    </div>

                    <p className="course-progress-text">
                        {publishedCourses} of {totalCourses} courses published
                    </p>

                </div>

            </div>

        </section>
    );
}

export default CourseStatistics;
