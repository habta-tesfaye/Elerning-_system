import { useState } from "react";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function App() {
    const [currentPage, setCurrentPage] = useState<
        "login" | "register"
    >("login");

    return (
        <div>
            {/* Navigation */}
            <nav>
                <button
                    type="button"
                    onClick={() => setCurrentPage("login")}
                >
                    Login
                </button>

                <button
                    type="button"
                    onClick={() => setCurrentPage("register")}
                >
                    Register
                </button>
            </nav>

            {/* Display selected page */}
            {currentPage === "login" ? (
                <LoginPage
                    onSwitchToRegister={() =>
                        setCurrentPage("register")
                    }
                />
            ) : (
                <RegisterPage
                    onSwitchToLogin={() =>
                        setCurrentPage("login")
                    }
                />
            )}
        </div>
    );
}

export default App;