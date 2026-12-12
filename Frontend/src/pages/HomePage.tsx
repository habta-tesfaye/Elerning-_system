
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./HomePage.css";

const images = [
    "/images/campus.jpg",
    "/images/students.jpg",
    "/images/learning.jpg"
];

function HomePage() {
    const [currentImage, setCurrentImage] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImage((previousImage) =>
                (previousImage + 1) % images.length
            );
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="home-page">

            {/* Hero Section */}
            <section className="hero">

                <img
                    src={images[currentImage]}
                    alt="Students learning"
                    className="hero-image"
                />

                <div className="hero-content">

                    <span className="hero-label">
                        YOUR FUTURE STARTS HERE
                    </span>

                    <h1>
                        Welcome to <span>E-Learning</span>
                    </h1>

                    <p>
                        Learn new skills, discover new opportunities,
                        and improve your knowledge from anywhere.
                        Start your learning journey with us today.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate("/courses")}
                    >
                        Explore Courses
                    </button>

                </div>
            </section>

            {/* Featured Courses */}
            <section className="featured-section">

                <div className="section-heading">
                    <span>OUR LEARNING PROGRAMS</span>
                    <h2>Explore Our Courses</h2>
                    <p>
                        Discover courses designed to help you develop
                        your skills and achieve your goals.
                    </p>
                </div>

                <div className="course-grid">

                    <div className="course-card">
                        <div className="course-icon computer-icon">
                            💻
                        </div>
                        <h3>Computer Science</h3>
                        <p>
                            Learn programming, software development,
                            and computer fundamentals.
                        </p>
                        <button onClick={() => navigate("/courses")}>
                            View Courses →
                        </button>
                    </div>

                    <div className="course-card">
                        <div className="course-icon web-icon">
                            🌐
                        </div>
                        <h3>Web Development</h3>
                        <p>
                            Build modern websites using HTML, CSS,
                            JavaScript, and React.
                        </p>
                        <button onClick={() => navigate("/courses")}>
                            View Courses →
                        </button>
                    </div>

                    <div className="course-card">
                        <div className="course-icon database-icon">
                            🗄️
                        </div>
                        <h3>Database Management</h3>
                        <p>
                            Understand databases, SQL, data storage,
                            and database management.
                        </p>
                        <button onClick={() => navigate("/courses")}>
                            View Courses →
                        </button>
                    </div>

                </div>

            </section>

            {/* Why Choose Us */}
            <section className="why-section">

                <div className="why-content">

                    <div className="why-text">
                        <span>WHY CHOOSE US?</span>

                        <h2>
                            Learn Better.
                            <br />
                            Grow Faster.
                        </h2>

                        <p>
                            Our E-Learning Management System provides
                            an accessible learning environment where
                            students and teachers can connect,
                            communicate, and achieve more.
                        </p>

                        <button onClick={() => navigate("/about")}>
                            Learn More
                        </button>
                    </div>

                    <div className="benefits-grid">

                        <div className="benefit-card">
                            <div>📚</div>
                            <h3>Quality Learning</h3>
                            <p>
                                Access organized learning materials
                                and educational resources.
                            </p>
                        </div>

                        <div className="benefit-card">
                            <div>⏰</div>
                            <h3>Learn Anytime</h3>
                            <p>
                                Study at your own pace and from
                                your preferred location.
                            </p>
                        </div>

                        <div className="benefit-card">
                            <div>👨‍🏫</div>
                            <h3>Expert Teachers</h3>
                            <p>
                                Learn with guidance and support
                                from your teachers.
                            </p>
                        </div>

                        <div className="benefit-card">
                            <div>🏆</div>
                            <h3>Track Progress</h3>
                            <p>
                                Follow your learning progress,
                                grades, and achievements.
                            </p>
                        </div>

                    </div>

                </div>

            </section>

            {/* Call To Action */}
            <section className="cta-section">

                <h2>Start Your Learning Journey Today!</h2>

                <p>
                    Create your account and discover new learning
                    opportunities with our E-Learning System.
                </p>

                <button
                    onClick={() => navigate("/register")}
                >
                    Get Started
                </button>

            </section>

            {/* Footer */}
            <footer className="home-footer">

                <div className="footer-content">

                    <div>
                        <h2>E-Learning</h2>
                        <p>
                            Making education accessible and
                            meaningful for everyone.
                        </p>
                    </div>

                    <div>
                        <h3>Quick Links</h3>
                        <button onClick={() => navigate("/")}>
                            Home
                        </button>
                        <button onClick={() => navigate("/about")}>
                            About
                        </button>
                        <button onClick={() => navigate("/courses")}>
                            Courses
                        </button>
                        <button onClick={() => navigate("/contact")}>
                            Contact
                        </button>
                    </div>

                    <div>
                        <h3>Account</h3>
                        <button onClick={() => navigate("/login")}>
                            Login
                        </button>
                        <button onClick={() => navigate("/register")}>
                            Register
                        </button>
                    </div>

                </div>

                <div className="footer-bottom">
                    <p>
                        © 2026 E-Learning Management System.
                        All rights reserved.
                    </p>
                </div>

            </footer>

        </div>
    );
}

export default HomePage;
