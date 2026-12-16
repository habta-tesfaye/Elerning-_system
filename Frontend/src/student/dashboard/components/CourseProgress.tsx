
import "./CourseProgress.css";

interface CourseProgressProps {
    totalCourses: number;
    completedCourses: number;
}

function CourseProgress({
    totalCourses,
    completedCourses
}: CourseProgressProps) {

    const progress = totalCourses > 0
        ? Math.round((completedCourses / totalCourses) * 100)
        : 0;

    return (
        <div className="course-progress-section">
            <h2>Course Progress</h2>

            <div className="progress-info">
                <span>Completed Courses</span>
                <strong>
                    {completedCourses} / {totalCourses}
                </strong>
            </div>

            <div className="progress-bar">
                <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <p className="progress-percentage">
                {progress}% Completed
            </p>
        </div>
    );
}

export default CourseProgress;
