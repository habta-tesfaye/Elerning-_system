
import type { ExamStatus as ExamStatusType } from "../services/exams.service";
import "./ExamStatus.css";

interface ExamStatusProps {
    status: ExamStatusType;
}

const statusConfig: Record<
    ExamStatusType,
    { label: string; description: string; icon: string }
> = {
    draft: {
        label: "Draft",
        description: "Not published",
        icon: "○"
    },
    published: {
        label: "Published",
        description: "Available to students",
        icon: "●"
    },
    closed: {
        label: "Closed",
        description: "No longer available",
        icon: "■"
    }
};

const ExamStatus = ({ status }: ExamStatusProps) => {
    const config = statusConfig[status];

    return (
        <span
            className={`exam-status exam-status-${status}`}
            role="status"
            aria-label={`Exam status: ${config.label}. ${config.description}`}
            title={config.description}
        >
            <span className="exam-status-indicator" aria-hidden="true">
                {config.icon}
            </span>

            <span className="exam-status-label">
                {config.label}
            </span>
        </span>
    );
};

export default ExamStatus;
