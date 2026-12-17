
import { BookOpen, CheckCircle2, TrendingUp } from "lucide-react";

import "./CourseProgress.css";

interface CourseProgressProps {
    totalCourses: number;
    completedCourses: number;
}

function CourseProgress({
    totalCourses,
    completedCourses
}: CourseProgressProps) {

    const percentage = totalCourses > 0
        ? Math.round((completedCourses / totalCourses) * 100)
        : 0;

    const remainingCourses = Math.max(
        0,
        totalCourses - completedCourses
    );

    return (
        <section className="learning-progress-card">

            <div className="learning-progress-header">
                <div className="learning-progress-icon">
                    <TrendingUp size={23} />
                </div>

                <div>
                    <h3>Learning Progress</h3>
                    <p>Your course completion overview</p>
                </div>
            </div>

            <div className="learning-progress-main">

                <div className="learning-progress-percentage">
                    <strong>{percentage}%</strong>
                    <span>Overall Progress</span>
                </div>

                <div className="learning-progress-bar-container">
                    <div className="learning-progress-bar">
                        <div
                            className="learning-progress-fill"
                            style={{
                                width: `${percentage}%`
                            }}
                        />
                    </div>

                    <div className="learning-progress-bar-labels">
                        <span>{completedCourses} completed</span>
                        <span>{totalCourses} total courses</span>
                    </div>
                </div>

            </div>

            <div className="learning-progress-details">

                <div className="learning-progress-item">
                    <div className="progress-item-icon completed">
                        <CheckCircle2 size={20} />
                    </div>

                    <div>
                        <strong>{completedCourses}</strong>
                        <span>Completed Courses</span>
                    </div>
                </div>

                <div className="learning-progress-item">
                    <div className="progress-item-icon remaining">
                        <BookOpen size={20} />
                    </div>

                    <div>
                        <strong>{remainingCourses}</strong>
                        <span>Remaining Courses</span>
                    </div>
                </div>

            </div>

            <div className="learning-progress-footer">
                {totalCourses === 0
                    ? "You are not enrolled in any courses yet."
                    : percentage === 100
                        ? "Excellent! You have completed all your enrolled courses."
                        : "Keep learning and continue making progress!"}
            </div>

        </section>
    );
}

export default CourseProgress;
