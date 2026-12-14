
import type { ExamStatus as ExamStatusType } from "../services/exams.service";
import "./ExamStatus.css";
interface ExamStatusProps {
    status: ExamStatusType;
}

const ExamStatus = ({ status }: ExamStatusProps) => {
    const statusClass = `exam-status exam-status-${status}`;

    return (
        <span className={statusClass}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
};

export default ExamStatus;
