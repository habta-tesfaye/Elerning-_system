
import { CheckCircle, Clock, XCircle } from "lucide-react";
import "./CourseStatus.css";

interface CourseStatusProps {
    status: string;
}

function CourseStatus({ status }: CourseStatusProps) {
    const normalizedStatus = status.toLowerCase();

    const statusConfig = {
        published: {
            label: "Published",
            icon: <CheckCircle size={16} />,
            className: "published"
        },
        draft: {
            label: "Draft",
            icon: <Clock size={16} />,
            className: "draft"
        },
        closed: {
            label: "Closed",
            icon: <XCircle size={16} />,
            className: "closed"
        }
    };

    const config =
        statusConfig[normalizedStatus as keyof typeof statusConfig] || {
            label: status || "Unknown",
            icon: <Clock size={16} />,
            className: "unknown"
        };

    return (
        <span className={`course-status-badge ${config.className}`}>
            {config.icon}
            <span>{config.label}</span>
        </span>
    );
}

export default CourseStatus;
