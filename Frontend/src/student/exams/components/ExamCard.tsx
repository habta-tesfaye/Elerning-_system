
import { Link } from "react-router-dom";
import type { StudentExam } from "../services/exams.service";
import "./ExamCard.css";

interface ExamCardProps {
    exam: StudentExam;
}

function ExamCard({ exam }: ExamCardProps) {

    const examType = (exam.exam_type || "online").toLowerCase();
    const examStatus = (exam.status || "draft").toLowerCase();

    const validExamId =
        Number.isSafeInteger(Number(exam.exam_id)) &&
        Number(exam.exam_id) > 0;

    const formatDate = (date: string | null) => {

        if (!date) return "Not specified";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not specified";
        }

        return parsedDate.toLocaleString();

    };

    const getPdfUrl = (fileUrl: string) => {

        if (/^https?:\/\//i.test(fileUrl)) {
            return fileUrl;
        }

        return `http://localhost:5000/${fileUrl.replace(/^\/+/, "")}`;

    };

    const statusLabel = examStatus.replace("_", " ");

    return (

        <article className="student-exam-card">

            {/* Card header */}
            <div className="student-exam-card-header">

                <div className="student-exam-icon">
                    {examType === "pdf" ? "📄" : "📝"}
                </div>

                <span className={`student-exam-status ${examStatus}`}>
                    {statusLabel}
                </span>

            </div>

            {/* Card body */}
            <div className="student-exam-card-body">

                <span className="student-exam-course">
                    {exam.course_code || "Course"}
                </span>

                <h3>
                    {exam.exam_title || "Untitled Exam"}
                </h3>

                <p className="student-exam-description">
                    {exam.description || "No exam instructions provided."}
                </p>

                {/* Exam information */}
                <div className="student-exam-information">

                    <div>
                        <span>Course</span>
                        <strong>
                            {exam.course_title || "Not available"}
                        </strong>
                    </div>

                    <div>
                        <span>Total marks</span>
                        <strong>
                            {exam.total_marks ?? 0}
                        </strong>
                    </div>

                    <div>
                        <span>Duration</span>
                        <strong>
                            {exam.duration_minutes ?? 0} minutes
                        </strong>
                    </div>

                    <div>
                        <span>Exam format</span>
                        <strong>
                            {examType === "pdf"
                                ? "PDF Exam"
                                : "Online Exam"}
                        </strong>
                    </div>

                    <div>
                        <span>Starts</span>
                        <strong>
                            {formatDate(exam.start_time)}
                        </strong>
                    </div>

                    <div>
                        <span>Ends</span>
                        <strong>
                            {formatDate(exam.end_time)}
                        </strong>
                    </div>

                </div>

                {/* Original PDF */}
                {examType === "pdf" && exam.exam_file_url && (

                    <a
                        href={getPdfUrl(exam.exam_file_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="student-exam-pdf-link"
                    >
                        📄 View Original PDF
                    </a>

                )}

                {/* Card footer */}
                <div className="student-exam-card-footer">

                    {examStatus === "published" && validExamId ? (

                        <Link
                            to={`/student/exams/${exam.exam_id}`}
                            className="student-exam-view-button"
                        >
                            {examType === "pdf"
                                ? "Start PDF Exam →"
                                : "View Exam Details →"}
                        </Link>

                    ) : (

                        <button
                            type="button"
                            className="student-exam-disabled-button"
                            disabled
                        >
                            {!validExamId
                                ? "Invalid Exam"
                                : examStatus === "draft"
                                    ? "Not Published"
                                    : "Exam Closed"}
                        </button>

                    )}

                </div>

            </div>

        </article>

    );
}

export default ExamCard;
