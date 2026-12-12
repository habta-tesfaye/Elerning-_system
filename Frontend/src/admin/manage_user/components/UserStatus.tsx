
import "./UserStatus.css";

interface UserStatusProps {
    status: "active" | "inactive" | "suspended";
}

function UserStatus({ status }: UserStatusProps) {

    return (
        <span className={`user-status user-status-${status}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
}

export default UserStatus;
