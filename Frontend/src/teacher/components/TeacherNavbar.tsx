import "./TeacherNavbar.css";

function TeacherNavbar() {
    return (
        <header style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 25px",
            backgroundColor: "#ffffff",
            borderBottom: "1px solid #e2e8f0"
        }}>
            <h2 style={{ margin: 0, color: "#1e293b" }}>
                Teacher Panel
            </h2>

            <span style={{ color: "#64748b" }}>
                Teacher
            </span>
        </header>
    );
}

export default TeacherNavbar;